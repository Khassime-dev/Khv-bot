// Anagramme : lettres mélangées d'un mot tiré au sort, à retrouver en 5 minutes.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const FICHIER = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "mots.json");
const TTL = 5 * 60 * 1000; // 5 minutes par manche
const etat = new Map(); // jid → { mot, melange, fin }

// Normalisation commune : minuscules, sans accent.
const norm = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

function chargerMots() {
  try {
    const liste = JSON.parse(fs.readFileSync(FICHIER, "utf8"));
    return Array.isArray(liste) && liste.length ? liste : null;
  } catch {
    return null;
  }
}

// Nettoyage paresseux des manches expirées.
function nettoyer() {
  const maintenant = Date.now();
  for (const [cle, v] of etat) if (maintenant > v.fin) etat.delete(cle);
}

// Mélange des lettres (retry si le mot revient tel quel).
function melanger(mot) {
  const lettres = [...mot];
  for (let i = 0; i < 12; i++) {
    for (let j = lettres.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [lettres[j], lettres[k]] = [lettres[k], lettres[j]];
    }
    if (lettres.join("") !== mot) break;
  }
  return lettres.join("");
}

export default {
  name: "mot-mystere",
  category: "Fun",
  aliases: ["anagramme"],
  desc: "Retrouve le mot mélangé (.mot-mystere pour lancer, .mot-mystere <mot> pour répondre)",
  run: async ({ jid, args }) => {
    try {
      const mots = chargerMots();
      if (!mots) return "❌ Mots indisponibles pour le moment.";

      nettoyer();
      const proposition = args.join(" ").trim();

      if (!proposition) {
        const mot = mots[Math.floor(Math.random() * mots.length)];
        const et = { mot, melange: melanger(mot), fin: Date.now() + TTL };
        etat.set(jid, et);
        return (
          `🔀 Anagramme (${[...norm(mot)].length} lettres) : ${et.melange}\n` +
          `Réponds avec .mot-mystere <mot> (valable 5 minutes).`
        );
      }

      const et = etat.get(jid);
      if (!et) return "⏳ Écris .mot-mystere pour lancer une manche.";
      if (Date.now() > et.fin) {
        etat.delete(jid);
        return "⏳ Écris .mot-mystere pour relancer.";
      }

      if (norm(proposition) === norm(et.mot)) {
        etat.delete(jid);
        return `✅ Correct ! Le mot était : ${et.mot}.`;
      }
      return `❌ Ce n'est pas ça… (${[...norm(et.mot)].length} lettres, il reste du temps !)`;
    } catch (e) {
      console.error("[mot-mystere]", e.message);
      return "❌ Anagramme indisponible.";
    }
  },
};
