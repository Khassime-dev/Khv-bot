export default {
  name: "sessions",
  aliases: ["delsession", "deconnecter"],
  category: "Outils",
  desc: "Sessions du bot : liste (propriétaire), suppression (propriétaire) ou déconnexion de la tienne",
  run: async ({ command, args, sessions, sender, isAdmin }) => {
    // .deconnecter : chacun supprime sa propre session, jamais celle des autres.
    if (command === "deconnecter") {
      const numero = String(sender || "").replace(/\D/g, "");
      if (!numero) return "Impossible de déterminer ton numéro.";

      const mienne = sessions.trouverSession(numero);
      if (!mienne) {
        return "🔒 Aucune session liée à ton numéro. Lie-le depuis la page de pairing.";
      }

      // Laisse le temps à la réponse de partir avant de couper la session.
      setTimeout(() => {
        sessions.stopSession(numero).catch(() => {});
      }, 1000);

      return `✅ Ta session (${numero}) est en cours de déconnexion. Tu peux te relier à tout moment depuis la page de pairing.`;
    }

    // .sessions et .delsession : réservés au propriétaire du bot.
    if (!isAdmin) return "⛔ Commande réservée au propriétaire du bot.";

    if (command === "delsession") {
      const numero = String(args[0] || "").replace(/\D/g, "");
      if (!numero) return "Usage : .delsession NUMERO";

      const cible = sessions.trouverSession(numero);
      if (!cible) return `❌ Aucune session pour ${numero}.`;

      // Laisse le temps à la réponse de partir avant de couper la session.
      setTimeout(() => {
        sessions.stopSession(numero).catch(() => {});
      }, 1000);

      return `🗑️ Session ${numero} supprimée.`;
    }

    const liste = sessions.detailsSessions();
    if (!liste.length) return "📵 Aucune session.";
    return (
      `📱 Sessions (${liste.length}) :\n` +
      liste
        .map((s) => `• ${s.numero || "en attente"} — ${s.connecte ? "connectée" : s.etat}`)
        .join("\n")
    );
  },
};
