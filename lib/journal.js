// Journal de bord : garde les dernières lignes de console en mémoire et les
// duplique dans logs/bot.log (rotation à 1 Mo). Alimente la commande .logs.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOSSIER = path.join(RACINE, "logs");
const FICHIER = path.join(DOSSIER, "bot.log");
const FICHIER_ANCIEN = FICHIER + ".old";
const MAX_LIGNES = 300; // tampon mémoire
const MAX_OCTETS = 1024 * 1024; // rotation du fichier

const tampon = [];
let installe = false;

function formater(args) {
  return args
    .map((a) => {
      if (typeof a === "string") return a;
      if (a instanceof Error) return (a.stack || a.message || String(a)).slice(0, 800);
      try {
        return JSON.stringify(a);
      } catch {
        return String(a);
      }
    })
    .join(" ")
    .slice(0, 2000);
}

// Remplace console.log/info/warn/error : on journalise PUIS on délègue.
export function installerJournal() {
  if (installe) return;
  installe = true;

  const originales = {
    log: console.log.bind(console),
    info: console.info.bind(console),
    warn: console.warn.bind(console),
    error: console.error.bind(console),
  };

  const ecrire = (niveau, args) => {
    const ligne = `${new Date().toISOString()} [${niveau}] ${formater(args)}`;
    tampon.push(ligne);
    while (tampon.length > MAX_LIGNES) tampon.shift();
    try {
      fs.mkdirSync(DOSSIER, { recursive: true });
      if (fs.existsSync(FICHIER) && fs.statSync(FICHIER).size > MAX_OCTETS) {
        try {
          fs.renameSync(FICHIER, FICHIER_ANCIEN);
        } catch {}
      }
      fs.appendFileSync(FICHIER, ligne + "\n");
    } catch {}
  };

  console.log = (...a) => {
    ecrire("info", a);
    originales.log(...a);
  };
  console.info = (...a) => {
    ecrire("info", a);
    originales.info(...a);
  };
  console.warn = (...a) => {
    ecrire("warn", a);
    originales.warn(...a);
  };
  console.error = (...a) => {
    ecrire("error", a);
    originales.error(...a);
  };
}

// Les n dernières lignes : fichier d'abord (survit au redémarrage), sinon mémoire.
export function lireJournal(n = 30) {
  const limite = Math.max(1, Math.min(Number(n) || 30, 200));
  try {
    if (fs.existsSync(FICHIER)) {
      const lignes = fs.readFileSync(FICHIER, "utf8").trimEnd().split("\n");
      if (lignes.length) return lignes.slice(-limite);
    }
  } catch {}
  return tampon.slice(-limite);
}
