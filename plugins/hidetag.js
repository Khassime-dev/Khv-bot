import { groupCtx } from "../lib/group.js";

export default {
  name: "hidetag",
  category: "Groupe",
  desc: "Message qui mentionne tout le monde discrètement",
  run: async ({ sock, jid, args, sender, isAdmin }) => {
    const g = await groupCtx(sock, jid, sender);
    if (!g.isGroup) return "Commande réservée aux groupes.";
    if (!(isAdmin || g.isSenderAdmin)) return "Réservé aux admins du groupe.";
    if (!args.length) return "Usage : .hidetag ton message";
    await sock.sendMessage(jid, { text: args.join(" "), mentions: g.meta.participants.map((p) => p.id) });
  },
};
