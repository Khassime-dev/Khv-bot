// Vérification des plugins — sans connexion réseau.
// Usage : node scripts/check-plugins.js  (code 1 en cas de plugin en panne)
// Charge chaque fichier de plugins/, signale ceux qui plantent, affiche le
// compte final des commandes actives.
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const RACINE = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DOSSIER = path.join(RACINE, "plugins");

const fichiers = fs.readdirSync(DOSSIER).filter((f) => f.endsWith(".js")).sort();
const noms = new Map(); // nom -> fichier (doublons)
const vus = new Set();
let commandes = 0;
let alias = 0;
let echecs = 0;

for (const f of fichiers) {
  try {
    const mod = await import(pathToFileURL(path.join(DOSSIER, f)).href);
    const candidats = Array.isArray(mod.default) ? mod.default : [mod.default];
    let dansCeFichier = 0;
    for (const p of candidats) {
      if (!p || typeof p !== "object" || !p.name || typeof p.run !== "function") {
        throw new Error(`commande invalide (name/run manquant) : ${JSON.stringify(p?.name)}`);
      }
      const cle = String(p.name).toLowerCase();
      if (noms.has(cle) && noms.get(cle) !== f) {
        console.warn(`⚠️  doublon : « ${cle} » défini dans ${noms.get(cle)} et ${f} (le dernier l'emporte)`);
      }
      noms.set(cle, f);
      vus.add(cle);
      commandes++;
      dansCeFichier++;
      for (const a of p.aliases || []) {
        alias++;
        vus.add(String(a).toLowerCase());
      }
    }
    console.log(`✅ ${f} (${dansCeFichier})`);
  } catch (e) {
    echecs++;
    console.log(`❌ ${f} — ${e.message}`);
  }
}

console.log("");
console.log(`Fichiers plugins : ${fichiers.length}`);
console.log(`Commandes déclarées : ${commandes} | alias : ${alias}`);
console.log(`Commandes actives (nom + alias) : ${vus.size}`);
console.log(echecs ? `❌ ${echecs} plugin(s) en panne.` : "✅ Aucun plugin en panne.");

process.exit(echecs ? 1 : 0);
