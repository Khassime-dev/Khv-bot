// Synonymes via Datamuse (API JSON gratuite, sans clé).
export default {
  name: "synonyme",
  category: "Outils",
  aliases: ["syn", "synonymes"],
  desc: "Synonymes d'un mot (.synonyme heureux)",
  run: async ({ args }) => {
    const mot = args.join(" ").trim().toLowerCase();
    if (!mot) return "Usage : .synonyme <mot>";

    try {
      const r = await fetch(
        `https://api.datamuse.com/words?rel_syn=${encodeURIComponent(mot)}&max=10`,
        { signal: AbortSignal.timeout(10000) }
      );
      if (!r.ok) return "Aucun synonyme trouvé.";

      const j = await r.json();
      if (!Array.isArray(j) || !j.length) return "Aucun synonyme trouvé.";

      const liste = j.map((x) => x.word).filter(Boolean);
      if (!liste.length) return "Aucun synonyme trouvé.";

      return `💬 Synonymes de *${mot}* :\n• ${liste.join("\n• ")}`;
    } catch (e) {
      console.error("[synonyme]", e.message);
      return "Aucun synonyme trouvé.";
    }
  },
};
