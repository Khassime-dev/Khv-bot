// Temps de fonctionnement du bot et date de démarrage.
export default {
  name: "uptime",
  category: "Infos",
  desc: "Afficher le temps de fonctionnement du bot",
  run: async () => {
    try {
      const total = Math.max(0, Math.floor(process.uptime()));
      const h = Math.floor(total / 3600);
      const m = Math.floor((total % 3600) / 60);
      const s = total % 60;
      const debut = new Date(Date.now() - total * 1000);
      return (
        `⏱️ Uptime : ${h}h ${m}m ${s}s\n` +
        `🚀 Démarré le : ${debut.toLocaleString("fr-FR")}`
      );
    } catch (e) {
      console.error("[uptime]", e.message);
      return "❌ Impossible d'afficher l'uptime, réessaie.";
    }
  },
};
