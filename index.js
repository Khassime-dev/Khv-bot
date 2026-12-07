import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { creerGestionnaire } from "./lib/sessions.js";
import { lancerWeb } from "./lib/web.js";
import { obtenirCle } from "./lib/cle.js";
import { loadCoranCitations } from "./lib/citations.js";
import { installerJournal } from "./lib/journal.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Variables d'environnement d'abord, config.env en secours (jamais l'inverse :
// dotenv ne remplace pas une variable déjà définie, et le bot démarre sans config.env).
dotenv.config({ path: path.join(__dirname, "config.env"), quiet: true });

// Journal de bord (logs/bot.log) : s'installe avant tout log, alimente .logs.
installerJournal();

// Dossiers de données créés automatiquement s'ils manquent.
for (const dossier of ["data", "tmp"]) {
  try {
    fs.mkdirSync(path.join(__dirname, dossier), { recursive: true });
  } catch {}
}

const MODE = String(process.env.PAIRING_MODE || "libre").trim().toLowerCase() === "cle" ? "cle" : "libre";
// Même port que le serveur web (lib/web.js) : SERVER_PORT prime sur PORT, sinon 3000.
const PORT = Number(process.env.SERVER_PORT || process.env.PORT) || 3000;
const DRY_RUN = process.env.DRY_RUN === "1";
const TTL_MINUTES = Number(process.env.PAIRING_TTL_MINUTES) || 5;
const LOG_LEVEL = process.env.LOG_LEVEL || "silent";
const DEBUG = process.env.BOT_DEBUG === "1";

// Mode « cle » : la clé sert uniquement à la page de pairing. Elle n'est jamais journalisée.
if (MODE === "cle") process.env.PAIR_KEY = obtenirCle();

// Le bot ne s'arrête jamais sur une erreur isolée (log en une ligne).
process.on("uncaughtException", (e) => console.error("[bot] Exception non gérée :", e?.message || e));
process.on("unhandledRejection", (e) => console.error("[bot] Rejet de promesse non géré :", e?.message || e));

const liste = (v, defaut = []) =>
  v && v.trim() ? v.split(",").map((s) => s.trim()).filter(Boolean) : defaut;
const chiffres = (v) => String(v || "").replace(/\D/g, "");

// ---------- Chargement des plugins ----------
const plugins = new Map();
const pluginAliases = new Map();
const pluginsDir = path.join(__dirname, "plugins");

if (!fs.existsSync(pluginsDir)) {
  console.error("Dossier plugins/ introuvable :", pluginsDir);
} else {
  for (const f of fs.readdirSync(pluginsDir).filter((f) => f.endsWith(".js"))) {
    try {
      const mod = await import(pathToFileURL(path.join(pluginsDir, f)).href);
      const candidats = Array.isArray(mod.default) ? mod.default : [mod.default];
      for (const p of candidats) {
        if (!p?.name || typeof p.run !== "function") {
          console.warn(`Plugin ignoré (name/run manquant) : ${f}`);
          continue;
        }
        plugins.set(p.name.toLowerCase(), p);
        for (const alias of p.aliases || []) pluginAliases.set(String(alias).toLowerCase(), p);
      }
    } catch (e) {
      console.error(`Erreur de chargement du plugin ${f} :`, e.message);
    }
  }
}
console.log(`Plugins chargés : ${plugins.size}`);

// ---------- Citations coran (réseau, non bloquant) ----------
// Le bot démarre même sans accès internet : un simple avertissement en cas d'échec.
(async () => {
  try {
    await Promise.race([
      loadCoranCitations(),
      new Promise((_, rej) => setTimeout(() => rej(new Error("délai dépassé")), 20000)),
    ]);
  } catch (e) {
    console.warn("Citations coran indisponibles :", e.message);
  }
})();

// ---------- Gestionnaire de sessions ----------
const PREFIXES = liste(process.env.PREFIX, ["."]);
const SUDO = [...new Set([...liste(process.env.SUDO), chiffres(process.env.OWNER_NUMBER)].filter(Boolean))];
const SESSIONS = liste(process.env.SESSIONS, ["session"]);

const api = creerGestionnaire({
  plugins,
  pluginAliases,
  PREFIXES,
  SUDO,
  SESSIONS,
  MAX_AGE_SEC: 30,
  DEBUG,
  LOG_LEVEL,
});

if (!DRY_RUN) {
  // Reprend les sessions existantes : aucun dossier n'est supprimé ni écrasé au démarrage.
  try {
    await api.restaurer();
  } catch (e) {
    console.error("Restauration des sessions :", e.message);
  }

  // Purge des sessions jamais validées (code non saisi) après PAIRING_TTL_MINUTES.
  const nettoyage = setInterval(() => {
    try {
      api.nettoyerNonValidees(TTL_MINUTES);
    } catch {}
  }, 60 * 1000);
  nettoyage.unref?.();
}

// ---------- Serveur web (page de pairing + /health) ----------
const serveur = lancerWeb(api);

console.log(`Khv-bot · port ${PORT} · mode ${MODE} · sessions ${DRY_RUN ? 0 : api.detailsSessions().length}`);
console.log(`Page de pairing : ${process.env.PUBLIC_URL || `http://IP:${PORT}/`}`);
if (DRY_RUN) console.log("DRY_RUN=1 : WhatsApp non lancé (serveur web uniquement).");

// ---------- Arrêt propre ----------
let enArret = false;
async function arreter(signal) {
  if (enArret) return;
  enArret = true;
  console.log(`Arrêt en cours (${signal})…`);
  try {
    serveur.close();
  } catch {}
  try {
    await api.fermerToutes();
  } catch {}
  setTimeout(() => process.exit(0), 1500);
}
process.on("SIGTERM", () => arreter("SIGTERM"));
process.on("SIGINT", () => arreter("SIGINT"));
