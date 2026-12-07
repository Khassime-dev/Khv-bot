// Tirage au sort : plage de nombres ou choix parmi une liste (hors ligne).
import crypto from "crypto";

const USAGE =
  "Usage :\n" +
  "• .alea 1-100 (plage)\n" +
  "• .alea 5 25 (nombre entre 5 et 25)\n" +
  "• .alea chien chat oiseau (choix au hasard)";

const hasard = (min, max) => crypto.randomInt(min, max + 1);

export default {
  name: "alea",
  category: "Outils",
  aliases: ["hasard", "random"],
  desc: "Nombre ou choix aléatoire (.alea 1-100, .alea chien chat)",
  run: async ({ args }) => {
    try {
      if (!args.length) return USAGE;

      // Plage : 1-100
      if (args.length === 1) {
        const plage = /^(-?\d+)\s*-\s*(-?\d+)$/.exec(args[0]);
        if (plage) {
          const a = Number(plage[1]);
          const b = Number(plage[2]);
          if (!Number.isFinite(a) || !Number.isFinite(b) || a === b) return USAGE;
          const min = Math.min(a, b);
          const max = Math.max(a, b);
          return `🎲 Nombre aléatoire : *${hasard(min, max)}* (${min}-${max})`;
        }
        if (/^-?\d+$/.test(args[0])) {
          const n = Number(args[0]);
          if (n < 1) return USAGE;
          return `🎲 Nombre aléatoire : *${hasard(1, n)}* (1-${n})`;
        }
        // Un seul mot : on en demande au moins deux pour un choix.
        return USAGE;
      }

      // Tous numériques : nombre entre min et max.
      if (args.every((a) => /^-?\d+$/.test(a))) {
        const nombres = args.map(Number);
        const min = Math.min(...nombres);
        const max = Math.max(...nombres);
        if (min === max) return USAGE;
        return `🎲 Nombre aléatoire : *${hasard(min, max)}* (${min}-${max})`;
      }

      // Sinon : choix au hasard dans la liste.
      const choix = args[crypto.randomInt(0, args.length)];
      return `🎲 Choix au hasard : *${choix}*`;
    } catch (e) {
      console.error("[alea]", e.message);
      return "❌ Tirage impossible, réessaie.";
    }
  },
};
