// Recherche directe via DuckDuckGo Instant Answer (API JSON, sans clé).
export default {
  name: "recherche",
  category: "Outils",
  aliases: ["search", "cherche"],
  desc: "Recherche rapide (.recherche Tour Eiffel)",
  run: async ({ args }) => {
    const q = args.join(" ").trim();
    if (!q) return "Usage : .recherche <requête>";

    try {
      const r = await fetch(
        "https://api.duckduckgo.com/?q=" +
          `${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`,
        { signal: AbortSignal.timeout(10000) }
      );
      if (!r.ok) return "🔎 Recherche indisponible (réseau).";

      const j = await r.json();
      const lignes = [];

      if (j?.AbstractText) {
        lignes.push(`📖 ${j.AbstractText}`);
        if (j.AbstractURL) lignes.push(`🔗 ${j.AbstractURL}`);
      } else {
        const sujets = [];
        const empiler = (liste) => {
          if (!Array.isArray(liste)) return;
          for (const s of liste) {
            if (!s) continue;
            if (Array.isArray(s.Topics)) empiler(s.Topics);
            else sujets.push(s);
          }
        };
        empiler(j?.RelatedTopics);

        for (const s of sujets.slice(0, 5)) {
          if (!s.Text) continue;
          lignes.push(`• ${s.Text}`);
          if (s.FirstURL) lignes.push(`  🔗 ${s.FirstURL}`);
        }
      }

      if (!lignes.length) return "Aucun résultat direct — essaie .wiki <requête>.";

      return `🔎 *${q}*\n\n${lignes.join("\n")}`;
    } catch (e) {
      console.error("[recherche]", e.message);
      return "🔎 Recherche indisponible (réseau).";
    }
  },
};
