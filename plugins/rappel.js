// Rappels différés persistés dans data/rappels.json et resynchronisés au démarrage.
// lib/api.js n'expose pas de getSock() : le sock est mémorisé à la création.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const FICHIER = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "rappels.json");
const MAX_DELAI = 30 * 24 * 60 * 60 * 1000; // 30 jours

let sockRef = null;
const timers = new Set();

const USAGE =
  "Usage : .rappel <délai> <texte>\n" +
  "Délai : 45 (secondes), 10m, 2h, 1j\n" +
  "Ex : .rappel 10m sors le linge";

function lire() {
  try {
    const v = JSON.parse(fs.readFileSync(FICHIER, "utf8"));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function ecrire(liste) {
  try {
    fs.mkdirSync(path.dirname(FICHIER), { recursive: true });
    fs.writeFileSync(FICHIER, JSON.stringify(liste, null, 2));
  } catch (e) {
    console.error("[rappel] écriture impossible :", e.message);
  }
}

function meme(r, x) {
  return x.jid === r.jid && x.texte === r.texte && x.fin === r.fin;
}

function retirer(r) {
  ecrire(lire().filter((x) => !meme(r, x)));
}

function formaterDuree(ms) {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s} s`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h`;
  const j = Math.round(h / 24);
  return `${j} j`;
}

function programmer(r) {
  const delai = r.fin - Date.now();
  if (delai <= 0) return;
  const t = setTimeout(async () => {
    timers.delete(t);
    retirer(r);
    if (!sockRef) {
      console.warn("[rappel] sock indisponible, rappel non envoyé.");
      return;
    }
    try {
      await sockRef.sendMessage(r.jid, { text: `⏰ Rappel : ${r.texte}` });
    } catch (e) {
      console.error("[rappel]", e.message);
    }
  }, delai);
  t.unref?.();
  timers.add(t);
}

// Au chargement du module : purge des rappels expirés + reschedule des futurs.
try {
  const liste = lire();
  const futures = liste.filter((r) => Number(r?.fin) > Date.now() && r?.jid && r?.texte);
  if (futures.length !== liste.length) ecrire(futures);
  for (const r of futures) programmer(r);
} catch (e) {
  console.error("[rappel] chargement impossible :", e.message);
}

export default {
  name: "rappel",
  category: "Outils",
  aliases: ["reminder"],
  desc: "Rappel personnel différé (.rappel 10m texte) — persiste après redémarrage",
  run: async ({ sock, jid, args }) => {
    try {
      sockRef = sock;

      if (args.length < 2) return USAGE;

      const m = /^(\d{1,9})([smhd]?)$/i.exec(args[0]);
      if (!m) return USAGE;

      const val = Number(m[1]);
      const suffixe = (m[2] || "s").toLowerCase();
      if (!val) return USAGE;

      const ms =
        val * (suffixe === "d" ? 86400000 : suffixe === "h" ? 3600000 : suffixe === "m" ? 60000 : 1000);
      if (ms > MAX_DELAI) return "Délai maximum : 30 jours.";

      const texte = args.slice(1).join(" ").trim();
      if (!texte) return USAGE;

      const r = { jid, texte, fin: Date.now() + ms };
      const liste = lire().filter((x) => !meme(r, x));
      liste.push(r);
      ecrire(liste);
      programmer(r);

      return `⏰ Rappel dans ${formaterDuree(ms)} : ${texte}`;
    } catch (e) {
      console.error("[rappel]", e.message);
      return "❌ Impossible de programmer le rappel.";
    }
  },
};
