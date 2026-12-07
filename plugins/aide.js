// Aide : liste des catégories ou détail d'une commande.
export default {
  name: "aide",
  category: "Infos",
  aliases: ["help", "aide"],
  desc: "Aide sur les commandes (.aide <commande>)",
  run: async ({ plugins, args, PREFIX = "." }) => {
    try {
      const liste = [...(plugins?.values?.() || [])].filter((p) => p && p.name);
      const recherche = String(args[0] || "").toLowerCase();

      if (recherche) {
        const p = liste.find(
          (x) =>
            String(x.name).toLowerCase() === recherche ||
            (x.aliases || []).some((a) => String(a).toLowerCase() === recherche)
        );
        if (!p)
          return `❓ Commande inconnue : ${args[0]}. Tape ${PREFIX}aide pour la liste des commandes.`;
        const alias =
          p.aliases && p.aliases.length
            ? p.aliases.map((a) => `${PREFIX}${a}`).join(", ")
            : "aucun";
        return (
          `📖 *${PREFIX}${p.name}*\n` +
          `Description : ${p.desc || "aucune"}\n` +
          `Catégorie : ${p.category || "Autres"}\n` +
          `Alias : ${alias}\n` +
          `Usage : ${PREFIX}${p.name}`
        );
      }

      const cats = new Map();
      for (const p of liste) {
        const c = p.category || "Autres";
        cats.set(c, (cats.get(c) || 0) + 1);
      }
      const lignes = [...cats.entries()]
        .sort((a, b) => a[0].localeCompare(b[0], "fr"))
        .map(([c, n]) => `• ${c} : ${n}`);

      return (
        `📚 *Aide — ${liste.length} commande(s)*\n\n` +
        `${lignes.join("\n")}\n\n` +
        `Tape ${PREFIX}aide <commande> pour le détail.\n` +
        `💡 Tape ${PREFIX}menu pour la liste complète.`
      );
    } catch (e) {
      console.error("[aide]", e.message);
      return "❌ Impossible d'afficher l'aide, réessaie.";
    }
  },
};
