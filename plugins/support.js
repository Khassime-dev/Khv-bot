// Afficher le lien de support (SUPPORT_LINK ou SUPPORT_GROUP).
export default {
  name: "support",
  category: "Infos",
  desc: "Afficher le lien du groupe de support",
  run: async () => {
    try {
      const lien = String(process.env.SUPPORT_LINK || process.env.SUPPORT_GROUP || "").trim();
      if (!lien)
        return (
          "❌ Lien de support non configuré.\n" +
          "Ajoute SUPPORT_LINK=… dans config.env pour afficher le lien de support."
        );
      return `💬 Lien de support : ${lien}`;
    } catch (e) {
      console.error("[support]", e.message);
      return "❌ Impossible d'afficher le lien de support, réessaie.";
    }
  },
};
