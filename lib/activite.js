// ============================================
// ACTIVITÉ DES GROUPES — compteurs uniquement
// (jamais de contenu de message, seulement : nombre + date)
//
// - data/activite.json, écriture groupée toutes les 30 s
// - semaine = lundi 00:00 → dimanche ; à chaque changement de semaine,
//   la semaine courante est archivée puis remise à zéro automatiquement.
// ============================================
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const fichier = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "activite.json");
const ECRITURE_MS = 30000; // écriture groupée
const MAX_ARCHIVES = 4; // semaines archivées conservées
const VERIF_MS = 60000; // contrôle changement de semaine (au plus par minute)

let data = null;
let sale = false;
let derniereVerif = 0;

// Clé ISO de semaine (2026-W50) basée sur le jeudi, en heure locale.
export function cleSemaine(d = new Date()) {
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const jour = (t.getDay() + 6) % 7; // lundi = 0
  t.setDate(t.getDate() - jour + 3); // jeudi de la semaine courante
  const annee = t.getFullYear();
  const debutAn = new Date(annee, 0, 1);
  const jours = Math.round((t - debutAn) / 86400000);
  const sem = Math.ceil((jours + debutAn.getDay() + 1) / 7);
  return `${annee}-W${String(sem).padStart(2, "0")}`;
}

// Lundi 00:00 de la semaine (heure locale).
export function debutSemaine(d = new Date()) {
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  t.setDate(t.getDate() - ((t.getDay() + 6) % 7));
  return t.getTime();
}

function vierge() {
  return {
    semaine: cleSemaine(),
    debut: debutSemaine(),
    groupes: {},
    archives: {},
  };
}

function groupeVierge() {
  return { total: 0, heures: new Array(24).fill(0), jours: new Array(7).fill(0), membres: {} };
}

function charger() {
  if (data) return data;
  try {
    data = JSON.parse(fs.readFileSync(fichier, "utf8"));
    if (!data || typeof data !== "object") data = vierge();
  } catch {
    data = vierge();
  }
  data.archives ||= {};
  data.groupes ||= {};
  data.semaine ||= cleSemaine();
  data.debut ||= debutSemaine();
  return data;
}

// Changement de semaine : on archive puis on repart de zéro.
function verifierSemaine(force = false) {
  const maintenant = Date.now();
  if (!force && maintenant - derniereVerif < VERIF_MS) return;
  derniereVerif = maintenant;

  const d = charger();
  const courante = cleSemaine();
  if (d.semaine === courante) return;

  d.archives[d.semaine] = { groupes: d.groupes };
  const cles = Object.keys(d.archives);
  if (cles.length > MAX_ARCHIVES) {
    cles.sort(); // les plus anciennes en premier
    for (const c of cles.slice(0, cles.length - MAX_ARCHIVES)) delete d.archives[c];
  }
  d.semaine = courante;
  d.debut = debutSemaine();
  d.groupes = {};
  sale = true;
}

// ---------- Écriture groupée ----------
function ecrire() {
  if (!sale || !data) return;
  try {
    fs.mkdirSync(path.dirname(fichier), { recursive: true });
    fs.writeFileSync(fichier, JSON.stringify(data));
    sale = false;
  } catch (e) {
    console.error("[activite] Écriture impossible :", e.message);
  }
}

export function flush() {
  verifierSemaine(true);
  ecrire();
}

const minuteur = setInterval(() => {
  verifierSemaine();
  ecrire();
}, ECRITURE_MS);
minuteur.unref?.();
process.on("exit", () => {
  try {
    ecrire();
  } catch {}
});

// ---------- Comptage ----------
export function noterMessage(gid, numero, nom = "") {
  if (!gid || !numero) return;
  verifierSemaine();
  const d = charger();
  const g = (d.groupes[gid] ||= groupeVierge());
  g.total++;

  const maintenant = Date.now();
  const dt = new Date(maintenant);
  g.heures[dt.getHours()] = (g.heures[dt.getHours()] || 0) + 1;
  const jour = (dt.getDay() + 6) % 7; // lundi = 0
  g.jours[jour] = (g.jours[jour] || 0) + 1;

  const m = (g.membres[numero] ||= { n: 0, dernier: 0, nom: "" });
  m.n++;
  m.dernier = maintenant;
  if (nom) m.nom = String(nom).slice(0, 40); // pushName, jamais le contenu
  sale = true;
}

// ---------- Lectures ----------
export function resumeSemaine(gid) {
  verifierSemaine();
  const d = charger();
  const g = d.groupes[gid];
  if (!g) return { semaine: d.semaine, debut: d.debut, total: 0, membres: [], jours: [], heures: [] };
  const membres = Object.entries(g.membres)
    .map(([numero, v]) => ({ numero, n: v.n, dernier: v.dernier, nom: v.nom || "" }))
    .sort((a, b) => b.n - a.n);
  return {
    semaine: d.semaine,
    debut: d.debut,
    total: g.total,
    membres,
    jours: g.jours || [],
    heures: g.heures || [],
  };
}

export function top(gid, n = 5) {
  return resumeSemaine(gid).membres.slice(0, n);
}

export function statsMembre(gid, numero) {
  const r = resumeSemaine(gid);
  const rang = r.membres.findIndex((x) => x.numero === numero);
  const m = rang >= 0 ? r.membres[rang] : null;
  return {
    semaine: r.semaine,
    total: r.total,
    rang: rang >= 0 ? rang + 1 : null,
    n: m?.n || 0,
    dernier: m?.dernier || 0,
    actifs: r.membres.length,
  };
}

// { total, jourActif (0=lundi), heurePic, jours, heures }
export function resumeDetaille(gid) {
  const r = resumeSemaine(gid);
  const maxJour = Math.max(0, ...(r.jours || []));
  const maxHeure = Math.max(0, ...(r.heures || []));
  return {
    semaine: r.semaine,
    debut: r.debut,
    total: r.total,
    actifs: r.membres.length,
    jours: r.jours || [],
    heures: r.heures || [],
    jourActif: maxJour > 0 ? r.jours.indexOf(maxJour) : -1,
    nbJourActif: maxJour,
    heurePic: maxHeure > 0 ? r.heures.indexOf(maxHeure) : -1,
    nbHeurePic: maxHeure,
  };
}

// Membres identifiés sans message depuis `jours` jours.
// `identifiants` : pour chaque membre, toutes ses clés connues (numéro, LID…).
export function inactifs(gid, identifiants, jours = 7) {
  const r = resumeSemaine(gid);
  const parCle = new Map();
  for (const m of r.membres) parCle.set(m.numero, m.dernier);

  const limite = Date.now() - jours * 86400000;
  const sortie = [];
  for (const [numero, cles] of identifiants) {
    let dernier = 0;
    for (const c of cles) {
      dernier = Math.max(dernier, parCle.get(c) || 0);
    }
    if (dernier < limite) sortie.push({ numero, dernier });
  }
  sortie.sort((a, b) => a.dernier - b.dernier);
  return sortie;
}
