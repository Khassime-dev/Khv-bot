// Lecture automatique des statuts WhatsApp (.status on / .status off).
//
// Pourquoi un module dédié (et pas le handler messages.upsert du bot) :
//  - l'ancien code lisait le statut APRÈS plusieurs filtres du handler
//    (type d'événement, `if (!m.message) continue`, activité, webhook…) :
//    un statut qui échouait à l'un d'eux n'était jamais lu ;
//  - les statuts reçus pendant une coupure / au démarrage arrivent par
//    l'événement `messaging-history.set`, que l'ancien code n'écoutait pas ;
//  - `readMessages` était appelé sans await sérialisé, sans anti-doublon et
//    SANS retry : le moindre échec réseau = statut oublié définitivement.
//
// Ici : écoute brute (notify ET append ET history), file d'attente sérialisée
// (une lecture à la fois, 1200 ms d'écart), 3 tentatives max, anti-doublon par
// key.id, état persisté dans data/status.json.
//
// Écrit en ESM : package.json porte "type": "module".
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { lireReglage } from "./reglages.js";

const FICHIER = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "status.json");
const BROADCAST = "status@broadcast";
const DELAI_MS = 1200; // pause entre deux lectures
const MAX_TENTATIVES = 3;
const MAX_VUS = 5000; // anti-doublon plafonné
const MAX_AGE_S = 24 * 60 * 60; // un statut expiré ne sert à rien

let etatCharge = false;
let actif = false;

const vus = new Set(); // key.id déjà traités (ordre d'insertion = FIFO)
let file = []; // { sock, key, id } — une lecture à la fois
let enCours = false;

// ------------------------------------------------------------------ état
function ecrireEtat() {
  try {
    fs.mkdirSync(path.dirname(FICHIER), { recursive: true });
    fs.writeFileSync(FICHIER, JSON.stringify({ actif }, null, 2));
  } catch (e) {
    console.error("[STATUS] écriture de l'état :", e?.message || e);
  }
}

function chargerEtat() {
  if (etatCharge) return;
  etatCharge = true;
  try {
    const brut = JSON.parse(fs.readFileSync(FICHIER, "utf8"));
    actif = !!brut?.actif;
  } catch {
    // Première exécution : on reprend l'ancien réglage .status (statusAuto)
    // pour ne pas désactiver silencieusement les bots déjà configurés.
    actif = !!lireReglage("statusAuto", false);
    ecrireEtat();
  }
}

export function setActif(valeur) {
  chargerEtat();
  actif = !!valeur;
  ecrireEtat();
  if (!actif) viderFile();
  return actif;
}

export function estActif() {
  chargerEtat();
  return actif;
}

// ------------------------------------------------------------------ file
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

function marquer(id) {
  vus.add(id);
  while (vus.size > MAX_VUS) vus.delete(vus.values().next().value);
}

function viderFile() {
  // Les entrées non lues sont retirées du anti-doublon : si .status est
  // réactivé, le même statut pourra être pris en charge à nouveau.
  for (const e of file) vus.delete(e.id);
  file = [];
}

async function lireStatut({ sock, key, id }) {
  let derniere = null;
  for (let tentative = 1; tentative <= MAX_TENTATIVES; tentative++) {
    try {
      // Clé d'origine copiée telle quelle : participant (LID ou numéro) inclus,
      // sans lui la receipt part vers le mauvais destinataire.
      await sock.readMessages([{ ...key }]);
      return true;
    } catch (e) {
      derniere = e;
      if (tentative < MAX_TENTATIVES) await pause(DELAI_MS);
    }
  }
  console.log(`[STATUS] échec lecture ${id} ${derniere?.message || derniere}`);
  return false;
}

function lancerFile() {
  if (enCours) return;
  enCours = true;
  (async () => {
    try {
      while (file.length) {
        if (!actif) {
          viderFile();
          break;
        }
        const entree = file.shift();
        await lireStatut(entree);
        if (file.length) await pause(DELAI_MS);
      }
    } catch (e) {
      console.error("[STATUS]", e?.message || e);
    } finally {
      enCours = false;
      if (file.length && actif) lancerFile();
    }
  })();
}

// ------------------------------------------------------------- filtres
// Déballe les enveloppes (ephemeral, viewOnce, deviceSent…) pour inspecter
// le vrai contenu du statut.
function deballer(message) {
  let msg = message;
  for (let i = 0; i < 5; i++) {
    const inner =
      msg?.ephemeralMessage?.message ||
      msg?.viewOnceMessage?.message ||
      msg?.viewOnceMessageV2?.message ||
      msg?.viewOnceMessageV2Extension?.message ||
      msg?.documentWithCaptionMessage?.message ||
      msg?.deviceSentMessage?.message;
    if (!inner) break;
    msg = inner;
  }
  return msg;
}

function traiter(sock, m) {
  if (!actif || !sock) return;
  const key = m?.key;
  if (!key) return;
  if (key.fromMe) return; // nos propres statuts
  if (key.remoteJid !== BROADCAST) return;
  if (!key.participant) return; // sans participant, la receipt est inutilisable
  if (!key.id) return;
  if (vus.has(key.id)) return;

  // Statut de plus de 24 h (ou horodatage absent → on ne devine pas).
  const ts = Number(m.messageTimestamp);
  if (Number.isFinite(ts) && ts > 0 && Date.now() / 1000 - ts > MAX_AGE_S) {
    marquer(key.id);
    return;
  }

  const contenu = deballer(m.message);
  if (contenu?.protocolMessage || contenu?.reactionMessage) {
    marquer(key.id);
    return;
  }

  marquer(key.id);
  file.push({ sock, key: { ...key }, id: key.id });
  lancerFile();
}

// ------------------------------------------------------------- écoute
// Deux messages du même statut peuvent arriver (upsert + history sync) :
// le Set par key.id évite le double envoi de receipt.
function consommer(sock, donnees) {
  const liste = Array.isArray(donnees)
    ? donnees
    : donnees && typeof donnees === "object"
      ? Object.values(donnees.messages || {})
      : [];
  for (const m of liste) {
    try {
      traiter(sock, m);
    } catch (e) {
      console.error("[STATUS]", e?.message || e);
    }
  }
}

// Un seul listener par socket, quel que soit le nombre d'appels
// (session principale, sessions multiples, reconnexion).
export function attacher(sock) {
  if (!sock) return false;
  if (sock.__statusReader) return false;
  sock.__statusReader = true;
  chargerEtat();

  // SANS filtre sur `type` : notify ET append (et tout le reste) sont lus.
  sock.ev.on("messages.upsert", (ev) => consommer(sock, ev?.messages));
  // Statuts reçus pendant une coupure / au démarrage (history sync).
  sock.ev.on("messaging-history.set", (ev) => consommer(sock, ev?.messages));

  return true;
}

export default { attacher, setActif, estActif };
