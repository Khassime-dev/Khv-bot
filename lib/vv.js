// Capture des messages à vue unique DÈS leur réception.
// WhatsApp retire le média du serveur quelques secondes après l'ouverture :
// on le télécharge donc tout de suite, on le sauvegarde sur disque (data/vv/),
// on l'envoie au numéro du bot, et .vv relira cette copie.
//
// Appelé par le handler messages.upsert SANS await : ne doit jamais lever
// d'exception, ne doit jamais retarder le traitement des commandes.
//
// NOTE : PROMT/PROMPT indiquait « CommonJS », mais package.json porte
// "type": "module" : un .js en CommonJS planterait à l'import. Écrit en ESM,
// comme tout le reste du projet (lib/, plugins/).
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { downloadMediaMessage } from "@whiskeysockets/baileys";
import pino from "pino";
import { lireReglage } from "./reglages.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DOSSIER = path.join(__dirname, "..", "data", "vv");
const TTL_MS = 7 * 24 * 60 * 60 * 1000; // purge au-delà de 7 jours
const PURGE_MS = 24 * 60 * 60 * 1000; // toutes les 24 h
const MAX_VUS = 500;

const logger = pino({ level: "silent" });
const TYPES = { imageMessage: "image", videoMessage: "video", audioMessage: "audio" };
const vus = new Set(); // ids déjà traités (dédoublon en mémoire)

const chiffres = (v) => String(v ?? "").replace(/\D/g, "");

// ---------------------------------------------------------------- déballage
// Jusqu'à 5 niveaux : viewOnceMessageV2, viewOnceMessageV2Extension,
// viewOnceMessage, puis les enveloppes neutres (ephemeral, deviceSent…).
export function deballer(message) {
  let msg = message;
  let vueUnique = false;
  for (let i = 0; i < 5; i++) {
    const vu =
      msg?.viewOnceMessageV2?.message ||
      msg?.viewOnceMessageV2Extension?.message ||
      msg?.viewOnceMessage?.message;
    if (vu) {
      vueUnique = true;
      msg = vu;
      continue;
    }
    const autre = msg?.ephemeralMessage?.message || msg?.deviceSentMessage?.message;
    if (!autre) break;
    msg = autre;
  }
  return { contenu: msg, vueUnique };
}

function estVueUnique(contenu) {
  for (const cle of Object.keys(TYPES)) {
    if (contenu?.[cle]?.viewOnce === true) return cle;
  }
  return null;
}

// ---------------------------------------------------------------- utilitaires
function extension(mimetype = "", type = "") {
  const mt = String(mimetype).toLowerCase();
  if (mt.includes("ogg")) return "ogg";
  if (mt.includes("mp4")) return "mp4";
  if (mt.includes("jpeg") || mt.includes("jpg")) return "jpg";
  if (mt.includes("png")) return "png";
  if (mt.includes("webp")) return "webp";
  if (mt.includes("mp3")) return "mp3";
  if (mt === "audio/mpeg") return "mp3";
  if (type === "video") return "mp4";
  if (type === "audio") return "ogg";
  return "jpg";
}

const idValide = (id) => /^[A-Za-z0-9_-]{1,120}$/.test(String(id || ""));

// Jid du bot lui-même (sock.user.id est du type « 123:45@s.whatsapp.net »).
function jidBot(sock) {
  const brut = String(sock?.user?.id || "");
  if (!brut) return null;
  const numero = chiffres(brut.split("@")[0].split(":")[0]);
  return numero ? `${numero}@s.whatsapp.net` : null;
}

// ---------------------------------------------------------------- capture
async function traiter(sock, m) {
  // .autovv off : aucune capture (le téléchargement serait inutile).
  if (!lireReglage("autovv", true)) return;

  if (!m?.message || m.key?.fromMe) return;
  const id = m.key?.id;
  if (!idValide(id) || vus.has(id)) return;
  vus.add(id);
  if (vus.size > MAX_VUS) vus.delete(vus.values().next().value);

  const { contenu, vueUnique } = deballer(m.message);
  if (!contenu) return;
  const cleVue = estVueUnique(contenu);
  const cle = cleVue || (vueUnique ? Object.keys(TYPES).find((k) => contenu[k]) : null);
  if (!cle) return; // pas une vue unique

  const media = contenu[cle];
  const type = TYPES[cle];
  const expediteurJid = m.key.participant || m.key.remoteJid || "";
  const expediteur = chiffres(String(expediteurJid).split("@")[0].split(":")[0]);
  const meta = {
    type,
    mimetype: media.mimetype || (type === "audio" ? "audio/ogg; codecs=opus" : ""),
    ptt: type === "audio" && !!media.ptt,
    caption: String(media.caption || media.text || "").trim(),
    expediteur,
    chat: m.key.remoteJid || "",
    date: Date.now(),
  };

  const buffer = await downloadMediaMessage(
    { key: m.key, message: contenu },
    "buffer",
    {},
    { logger, reuploadRequest: sock.updateMediaMessage }
  );
  if (!buffer?.length) throw new Error("téléchargement vide");

  // --- sauvegarde sur disque (ce que .vv relira) ---
  fs.mkdirSync(DOSSIER, { recursive: true });
  const base = path.join(DOSSIER, id);
  fs.writeFileSync(`${base}.${extension(meta.mimetype, meta.type)}`, buffer);
  fs.writeFileSync(`${base}.json`, JSON.stringify(meta, null, 2));

  // --- envoi immédiat au numéro du bot ---
  const dest = jidBot(sock);
  if (dest) {
    const lignes = [
      `👁️ *Vue unique de ${meta.expediteur || "?"}*`,
      meta.caption ? `📝 ${meta.caption}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    if (meta.type === "audio") {
      // un audio n'accepte pas de légende : audio puis texte.
      await sock.sendMessage(dest, {
        audio: buffer,
        mimetype: meta.mimetype,
        ptt: meta.ptt,
      });
      await sock.sendMessage(dest, { text: lignes });
    } else {
      const contenuAEnvoyer =
        meta.type === "video" ? { video: buffer, caption: lignes } : { image: buffer, caption: lignes };
      await sock.sendMessage(dest, contenuAEnvoyer);
    }
  }
}

// Point d'entrée : démarre la capture sans l'attendre, sans jamais throw.
export function capturer(sock, m) {
  try {
    traiter(sock, m).catch((e) => console.error("[vv] capture échouée :", e?.message || e));
  } catch (e) {
    console.error("[vv] capture échouée :", e?.message || e);
  }
}

// ---------------------------------------------------------------- lecture
// { info, buffer } si la copie existe, sinon null.
export function recuperer(id) {
  try {
    if (!idValide(id)) return null;
    const base = path.join(DOSSIER, id);
    const meta = JSON.parse(fs.readFileSync(`${base}.json`, "utf8"));
    const media = fs
      .readdirSync(DOSSIER)
      .find((f) => f.startsWith(`${id}.`) && !f.endsWith(".json"));
    if (!media) return null;
    const buffer = fs.readFileSync(path.join(DOSSIER, media));
    if (!buffer.length) return null;
    return { info: meta, buffer };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- purge
// Supprime les copies de plus de 7 jours (au démarrage puis toutes les 24 h).
export function purgerAnciens(aujourdhui = Date.now()) {
  let retirees = 0;
  try {
    for (const f of fs.readdirSync(DOSSIER)) {
      const chemin = path.join(DOSSIER, f);
      try {
        if (aujourdhui - fs.statSync(chemin).mtimeMs > TTL_MS) {
          fs.unlinkSync(chemin);
          retirees++;
        }
      } catch {}
    }
  } catch {
    return 0; // dossier absent : rien à purger
  }
  if (retirees) console.log(`[vv] purge : ${retirees} fichier(s) de plus de 7 jours.`);
  return retirees;
}

// Démarrage : dossier créé + purge immédiate, puis programmation des 24 h.
try {
  fs.mkdirSync(DOSSIER, { recursive: true });
  purgerAnciens();
} catch (e) {
  console.error("[vv] purge échouée :", e?.message || e);
}
const minuterie = setInterval(() => {
  try {
    purgerAnciens();
  } catch (e) {
    console.error("[vv] purge échouée :", e?.message || e);
  }
}, PURGE_MS);
minuterie.unref?.();
