// Afficher le propriétaire du bot (OWNER_NUMBER).
export default {
  name: "owner",
  category: "Infos",
  desc: "Afficher le propriétaire du bot",
  run: async ({ sender }) => {
    try {
      const chiffres = (v) => String(v || "").replace(/\D/g, "");
      const owner = chiffres(process.env.OWNER_NUMBER);
      const moi = !!owner && chiffres(sender) === owner;
      return `👑 Propriétaire : ${owner || "non configuré"}${moi ? "\nC'est toi 🎉" : ""}`;
    } catch (e) {
      console.error("[owner]", e.message);
      return "❌ Impossible d'afficher le propriétaire, réessaie.";
    }
  },
};
