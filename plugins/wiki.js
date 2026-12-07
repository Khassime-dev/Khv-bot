// Résumé d'un article Wikipédia français (REST API, sans clé).
export default {
  name: "wiki",
  category: "Outils",
  aliases: ["wikipedia"],
  desc: "Résumé d'un article Wikipédia (.wiki Paris)",
  run: async ({ args }) => {
    const requete = args.join(" ").trim();
    if (!requete) return "Usage : .wiki <requête>";

    try {
      let r = await fetch(
        `https://fr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(requete)}`,
        { signal: AbortSignal.timeout(10000) }
      );

      if (r.status === 404) {
        // Recherche de titre puis nouvel essai sur le 1er résultat.
        const rs = await fetch(
          "https://fr.wikipedia.org/w/api.php?action=opensearch" +
            `&search=${encodeURIComponent(requete)}&limit=3&format=json`,
          { signal: AbortSignal.timeout(10000) }
        );
        let titre = "";
        if (rs.ok) {
          const liste = await rs.json();
          titre = liste?.[1]?.[0] || "";
        }
        if (!titre) return "Aucun article trouvé (réseau ?).";
        r = await fetch(
          `https://fr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titre)}`,
          { signal: AbortSignal.timeout(10000) }
        );
      }

      if (!r.ok) return "Aucun article trouvé (réseau ?).";

      const j = await r.json();
      const extrait = j?.extract || "";
      if (!extrait) return "Aucun article trouvé (réseau ?).";

      const lien = j?.content_urls?.desktop?.page || "";
      return `📚 *${j.title || requete}*\n\n${extrait}` + (lien ? `\n\n🔗 ${lien}` : "");
    } catch (e) {
      console.error("[wiki]", e.message);
      return "Aucun article trouvé (réseau ?).";
    }
  },
};
