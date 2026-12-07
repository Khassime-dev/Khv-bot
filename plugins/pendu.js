// Pendu : .pendu démarre une partie, .pendu <lettre> ou .pendu <mot> propose.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const FICHIER = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "mots.json");
const TTL = 5 * 60 * 1000; // 5 minutes par partie
const VIES = 6;
const etat = new Map(); // jid → { mot, trouves: Set, ratees: Set, fin }

// Normalisation commune : minuscules, sans accent.
const norm = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

// Représentation textuelle des étapes (index = nombre de lettres ratées).
const ETAPES = [
  "    _________\n    |       |\n    |       \n    |       \n    |       \n____|_______",
  "    _________\n    |       |\n    |  O    \n    |       \n    |       \n____|_______",
  "    _________\n    |       |\n    |  O    \n    |  |    \n    |       \n____|_______",
  "    _________\n    |       |\n    |  O    \n    | /|    \n    |       \n____|_______",
  "    _________\n    |       |\n    |  O    \n    | /|\\   \n    |       \n____|_______",
  "    _________\n    |       |\n    |  O    \n    | /|\\   \n    | /     \n____|_______",
  "    _________\n    |       |\n    |  O    \n    | /|\\   \n    | / \\   \n____|_______",
];

function chargerMots() {
  try {
    const liste = JSON.parse(fs.readFileSync(FICHIER, "utf8"));
    return Array.isArray(liste) && liste.length ? liste : null;
  } catch {
    return null;
  }
}

// Nettoyage paresseux des parties expirées.
function nettoyer() {
  const maintenant = Date.now();
  for (const [cle, v] of etat) if (maintenant > v.fin) etat.delete(cle);
}

// Mot avec lettres trouvées en majuscules, les autres en _ (espaces conservés).
function afficherMot(et) {
  const brut = [...et.mot];
  const index = brut.map((c) => norm(c)); // « é » → « e »
  return brut
    .map((c, i) => {
      const n = index[i];
      if (!n || !/[a-z]/.test(n)) return c; // espace ou autre caractère
      return et.trouves.has(n) ? c : "_";
    })
    .join(" ");
}

function toutesTrouvees(et) {
  const lettres = [...norm(et.mot)].filter((c) => /[a-z]/.test(c));
  return lettres.length > 0 && lettres.every((c) => et.trouves.has(c));
}

function afficher(et) {
  const vies = VIES - et.ratees.size;
  const coeurs = "❤️".repeat(vies) + "🤍".repeat(VIES - vies);
  const utilisees =
    [...new Set([...et.trouves, ...et.ratees])].filter((c) => c.length === 1).sort().join(", ") ||
    "—";
  return (
    `${afficherMot(et)}\n${ETAPES[Math.min(et.ratees.size, VIES)]}\n` +
    `Vies : ${coeurs} (${vies}/${VIES})\nLettres utilisées : ${utilisees}`
  );
}

function nouvellePartie(jid, mots) {
  const mot = mots[Math.floor(Math.random() * mots.length)];
  const et = { mot, trouves: new Set(), ratees: new Set(), fin: Date.now() + TTL };
  etat.set(jid, et);
  return et;
}

export default {
  name: "pendu",
  category: "Fun",
  desc: "Jeu du pendu (.pendu pour commencer, .pendu <lettre> pour proposer)",
  run: async ({ jid, args }) => {
    try {
      const mots = chargerMots();
      if (!mots) return "❌ Jeu indisponible pour le moment.";

      nettoyer();
      const proposition = args.join("").trim();

      if (!proposition) {
        const et = nouvellePartie(jid, mots);
        const nb = [...norm(et.mot)].filter((c) => /[a-z]/.test(c)).length;
        return (
          `🎮 Pendu ! Mot à deviner : ${nb} lettres.\n${afficher(et)}\n` +
          `Propose une lettre ou le mot complet avec .pendu <lettre>.`
        );
      }

      const et = etat.get(jid);
      if (!et) return "⏳ Écris .pendu pour commencer une partie.";
      if (Date.now() > et.fin) {
        etat.delete(jid);
        return "⏳ Écris .pendu pour relancer une partie.";
      }

      // Proposition du mot complet.
      if (proposition.length > 1) {
        if (norm(proposition) === norm(et.mot)) {
          [...norm(et.mot)].filter((c) => /[a-z]/.test(c)).forEach((c) => et.trouves.add(c));
          etat.delete(jid);
          return `🎉 Gagné ! Le mot était : ${et.mot}.\n${afficher(et)}`;
        }
        et.ratees.add(`mot:${norm(proposition)}`);
        if (et.ratees.size >= VIES) {
          etat.delete(jid);
          return `💀 Perdu ! Le mot était : ${et.mot}.\n${afficher(et)}`;
        }
        return `❌ Mauvais mot, tu perds une vie !\n${afficher(et)}`;
      }

      // Proposition d'une lettre.
      const lettre = norm(proposition);
      if (!/[a-z]/.test(lettre)) return "Propose une lettre de l'alphabet ou le mot complet.";
      if (et.trouves.has(lettre) || et.ratees.has(lettre)) {
        return `Tu as déjà utilisé la lettre « ${lettre.toUpperCase()} ».\n${afficher(et)}`;
      }

      const lettresDuMot = [...new Set([...norm(et.mot)].filter((c) => /[a-z]/.test(c)))];
      if (lettresDuMot.includes(lettre)) {
        et.trouves.add(lettre);
        if (toutesTrouvees(et)) {
          etat.delete(jid);
          return `🎉 Gagné ! Le mot était : ${et.mot}.\n${afficher(et)}`;
        }
        return `✅ Bien vu !\n${afficher(et)}`;
      }

      et.ratees.add(lettre);
      if (et.ratees.size >= VIES) {
        etat.delete(jid);
        return `💀 Perdu ! Le mot était : ${et.mot}.\n${afficher(et)}`;
      }
      return `❌ Raté !\n${afficher(et)}`;
    } catch (e) {
      console.error("[pendu]", e.message);
      return "❌ Jeu indisponible.";
    }
  },
};
