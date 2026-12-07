// Sondage de groupe : une question et de 2 à 10 options (séparateur | ou ;).
export default {
  name: "sondage",
  category: "Groupe",
  desc: "Créer un sondage (.sondage Question | Option 1 | Option 2)",
  run: async ({ sock, jid, args, PREFIX = "." }) => {
    try {
      const brut = args.join(" ").trim();
      const usage =
        `Format : ${PREFIX}sondage Question ? | Option 1 | Option 2\n` +
        `(2 à 10 options, séparateur | ou ;)\n` +
        `Exemple : ${PREFIX}sondage Tu préfères ? | Pizza | Burger`;

      if (!brut) return usage;

      const parties = brut
        .split(/[|;]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const question = parties.shift();
      const options = parties;

      if (!question || options.length < 2) return usage;
      if (options.length > 10) return "❌ Maximum 10 options pour un sondage.";

      await sock.sendMessage(jid, {
        poll: { name: question, values: options, selectableCount: 1 },
      });
    } catch (e) {
      console.error("[sondage]", e.message);
      return "❌ Impossible de créer le sondage, réessaie.";
    }
  },
};
