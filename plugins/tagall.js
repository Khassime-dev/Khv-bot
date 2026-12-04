import { groupCtx } from "../lib/group.js";

export default {
  name: "tagall",
  category: "Groupe",
  desc: "Mentionner tous les membres",
  run: async ({ sock, m, jid, args, sender, isAdmin }) => {
    const g = await groupCtx(sock, jid, sender);
    if (!g.isGroup) return "Commande réservée aux groupes.";
    if (!(isAdmin || g.isSenderAdmin)) return "Réservé aux admins du groupe.";
    const ids = g.meta.participants.map((p) => p.id);
    const titre = args.join(" ") || "Annonce";
    await sock.sendMessage(
      jid,
      { text: `📢 *${titre}*\n\n` + ids.map((i) => `@${i.split("@")[0]}`).join("\n"), mentions: ids },
      { quoted: m }
    );
  },
};
