import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const fichier = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "reglages.json");

// Cache mémoire : les réglages sont lus à chaque message (mode, bans,
// autoreact…), le fichier ne doit pas être relu à chaque fois.
let cache = null;

function lire() {
  if (cache) return cache;
  try {
    cache = JSON.parse(fs.readFileSync(fichier, "utf8"));
  } catch {
    cache = {};
  }
  return cache;
}

export const lireReglage = (cle, defaut = false) => lire()[cle] ?? defaut;

export function ecrireReglage(cle, valeur) {
  const r = lire();
  r[cle] = valeur;
  fs.mkdirSync(path.dirname(fichier), { recursive: true });
  fs.writeFileSync(fichier, JSON.stringify(r, null, 2));
}
