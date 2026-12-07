// Révoquer le lien d'invitation du groupe (le précédent devient invalide).
import { groupCtx } from "../lib/group.js";

export default {
  name: "revoke",
  category: "Groupe",
  desc: "Révoquer le lien d'invitation du groupe",
  run: async ({ sock, jid, sender, isAdmin }) => {
    try {
      const g = await groupCtx(sock, jid, sender);
      if (!g.isGroup) return "❌ Commande réservée aux groupes.";
      if (!(isAdmin || g.isSenderAdmin)) return "❌ Réservé aux admins du groupe.";
      if (!g.isBotAdmin) return "❌ Je dois être admin du groupe pour faire ça.";

      const code = await sock.groupRevokeInvite(jid);
      return `✅ Nouveau lien d'invitation :\nhttps://chat.whatsapp.com/${code}`;
    } catch (e) {
      console.error("[revoke]", e.message);
      return "❌ Impossible de révoquer le lien, réessaie.";
    }
  },
};
