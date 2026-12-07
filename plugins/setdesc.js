// Modifier la description du groupe (effacement avec "clear").
import { groupCtx } from "../lib/group.js";

export default {
  name: "setdesc",
  category: "Groupe",
  desc: "Définir la description du groupe (.setdesc <texte> ou clear)",
  run: async ({ sock, jid, args, sender, isAdmin, PREFIX = "." }) => {
    try {
      const g = await groupCtx(sock, jid, sender);
      if (!g.isGroup) return "❌ Commande réservée aux groupes.";
      if (!(isAdmin || g.isSenderAdmin)) return "❌ Réservé aux admins du groupe.";
      if (!g.isBotAdmin) return "❌ Je dois être admin du groupe pour faire ça.";

      const texte = args.join(" ").trim();
      if (!texte)
        return `❌ Écris la nouvelle description : ${PREFIX}setdesc <texte> (ou ${PREFIX}setdesc clear pour effacer).`;

      const effacer = /^clear$/i.test(texte);
      await sock.groupUpdateDescription(jid, effacer ? "" : texte);
      return effacer ? "✅ Description du groupe effacée." : "✅ Description du groupe mise à jour.";
    } catch (e) {
      console.error("[setdesc]", e.message);
      return "❌ Impossible de modifier la description, réessaie.";
    }
  },
};
