// Définition d'un mot via Dictionary API (dictionnaire français, sans clé).
export default {
  name: "definition",
  category: "Outils",
  aliases: ["def"],
  desc: "Définition d'un mot en français (.definition patience)",
  run: async ({ args }) => {
    const mot = args.join(" ").trim();
    if (!mot) return "Usage : .definition <mot>";

    try {
      const r = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/fr/${encodeURIComponent(mot)}`,
        { signal: AbortSignal.timeout(10000) }
      );
      if (!r.ok) return "Aucune définition trouvée.";

      const j = await r.json();
      const entree = Array.isArray(j) ? j[0] : null;
      const sens = entree?.meanings?.[0];
      const texte = sens?.definitions?.[0]?.definition;
      if (!texte) return "Aucune définition trouvée.";

      const categorie = sens?.partOfSpeech ? `${sens.partOfSpeech} — ` : "";
      return `📖 *${entree.word || mot}*\n${categorie}${texte}`;
    } catch (e) {
      console.error("[definition]", e.message);
      return "Aucune définition trouvée.";
    }
  },
};
