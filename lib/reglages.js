import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const fichier = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "reglages.json");

function lire() {
  try {
    return JSON.parse(fs.readFileSync(fichier, "utf8"));
  } catch {
    return {};
  }
}

export const lireReglage = (cle, defaut = false) => lire()[cle] ?? defaut;

export function ecrireReglage(cle, valeur) {
  const r = lire();
  r[cle] = valeur;
  fs.mkdirSync(path.dirname(fichier), { recursive: true });
  fs.writeFileSync(fichier, JSON.stringify(r, null, 2));
}
