// Vérification des liens de README.md et de DEPLOY.md — Node seul, sans dépendance.
// Usage :
//   node scripts/check-links.js            liens relatifs + externes (HEAD, repli GET, 8 s)
//   node scripts/check-links.js --relatif  liens relatifs uniquement (aucun réseau)
// Une ligne par lien : OK / IGNORÉ / ÉCHEC — code de sortie 1 si un lien échoue.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const RACINE = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const RELATIF_SEULEMENT = process.argv.includes("--relatif");
const FICHIERS = ["README.md", "DEPLOY.md"];
const TIMEOUT_MS = 8000;

const resultats = [];
const dire = (etat, source, lien, detail = "") =>
  resultats.push(`${etat.padEnd(7)} ${source.padEnd(10)} ${lien}${detail ? `  — ${detail}` : ""}`);

// Tous les liens Markdown, y compris ceux des badges [![alt](image)](cible).
function extraireLiens(texte) {
  const trouves = [];
  let i = texte.indexOf("](");
  while (i !== -1) {
    // Cible : de l'après "](" jusqu'au ")" non échappé (une seule ligne).
    let j = i + 2;
    while (j < texte.length && texte[j] !== ")" && texte[j] !== "\n") j++;
    const cible = texte.slice(i + 2, j).trim().split(/\s+/)[0] || "";
    if (cible) trouves.push(cible);

    // "[", ouvrant correspondant (les badges sont imbriqués : un tour par "](").
    let profondeur = 0;
    let k = i;
    for (; k >= 0; k--) {
      if (texte[k] === "]") profondeur++;
      else if (texte[k] === "[") {
        profondeur--;
        if (profondeur === 0) break;
      }
    }
    i = texte.indexOf("](", i + 2);
  }
  return trouves;
}

// Slug GitHub d'un titre de section (approximation : lettres, chiffres, espaces, tirets).
function slugGitHub(titre) {
  return titre
    .trim()
    .toLowerCase()
    .replace(/`/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // lien Markdown -> texte seul
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");
}

function ancresDuFichier(contenu) {
  return new Set(
    contenu
      .split(/\r?\n/)
      .map((l) => /^(#{1,6})\s+(.*)$/.exec(l))
      .filter(Boolean)
      .map((m) => slugGitHub(m[2]))
  );
}

// Lien relatif : le fichier existe-t-il ? L'ancre correspond-elle à un titre ?
function verifierRelatif(source, cible) {
  const [brut, ancre = ""] = cible.split("#");
  const base = path.dirname(path.join(RACINE, source));
  const chemin = brut ? path.resolve(base, decodeURIComponent(brut)) : path.join(RACINE, source);

  if (!fs.existsSync(chemin)) return { ok: false, detail: "fichier introuvable" };
  if (!ancre) return { ok: true, detail: fs.statSync(chemin).isDirectory() ? "dossier" : "fichier" };

  const cibleRel = path.relative(RACINE, chemin);
  if (!fs.existsSync(chemin) || fs.statSync(chemin).isDirectory())
    return { ok: false, detail: `ancre #${ancre} : cible non lisible` };
  const contenu = fs.readFileSync(chemin, "utf8");
  const attendues = ancresDuFichier(contenu);
  return attendues.has(decodeURIComponent(ancre).toLowerCase())
    ? { ok: true, detail: `ancre #${ancre} dans ${cibleRel}` }
    : { ok: false, detail: `ancre #${ancre} absente de ${cibleRel}` };
}

// Lien externe : HEAD (repli GET), timeout 8 s, OK si statut 200 à 399.
async function verifierExterne(url) {
  for (const methode of ["HEAD", "GET"]) {
    try {
      const r = await fetch(url, {
        method: methode,
        redirect: "follow",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (r.status >= 200 && r.status < 400)
        return { ok: true, detail: `${methode} ${r.status}` };
      if (methode === "HEAD") continue; // HEAD refusé : on retente en GET
      return { ok: false, detail: `${methode} ${r.status}` };
    } catch (e) {
      if (methode === "HEAD") continue;
      const cause = e?.name === "TimeoutError" || e?.name === "AbortError" ? "délai dépassé" : e?.name || e?.message;
      return { ok: false, detail: `${methode} : ${cause}` };
    }
  }
  return { ok: false, detail: "requête impossible" };
}

let echecs = 0;
for (const source of FICHIERS) {
  const chemin = path.join(RACINE, source);
  if (!fs.existsSync(chemin)) {
    dire("ÉCHEC", source, source, "fichier absent");
    echecs++;
    continue;
  }
  for (const lien of extraireLiens(fs.readFileSync(chemin, "utf8"))) {
    if (/^https?:\/\//i.test(lien)) {
      if (RELATIF_SEULEMENT) {
        dire("IGNORÉ", source, lien, "mode relatif (sans réseau)");
        continue;
      }
      const r = await verifierExterne(lien);
      dire(r.ok ? "OK" : "ÉCHEC", source, lien, r.detail);
      if (!r.ok) echecs++;
      continue;
    }
    if (/^(mailto:|tel:)/i.test(lien)) {
      dire("IGNORÉ", source, lien, "protocole non testé");
      continue;
    }
    const r = verifierRelatif(source, lien);
    dire(r.ok ? "OK" : "ÉCHEC", source, lien, r.detail);
    if (!r.ok) echecs++;
  }
}

console.log("Vérification des liens :");
for (const l of resultats) console.log(`  ${l}`);
console.log("");
if (echecs) {
  console.log(`❌ ${echecs} lien(s) en échec.`);
  process.exit(1);
}
console.log("✅ Tous les liens sont valides.");
