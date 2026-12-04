import { groupCtx } from "../lib/group.js";

export default {
  name: "link",
  category: "Groupe",
  desc: "Obtenir le lien d'invitation du groupe",
  run: async ({ sock, jid, sender, isAdmin }) => {
    const g = await groupCtx(sock, jid, sender);
    if (!g.isGroup) return "Commande réservée aux groupes.";
    if (!(isAdmin || g.isSenderAdmin)) return "Réservé aux admins du groupe.";
    if (!g.isBotAdmin) return "Je dois être admin du groupe pour faire ça.";
    return "https://chat.whatsapp.com/" + (await sock.groupInviteCode(jid));
  },
};
