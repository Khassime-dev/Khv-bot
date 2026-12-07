import { groupCtx } from "../lib/group.js";

export default {
  name: "groupinfo",
  category: "Groupe",
  aliases: ["infogroupe", "ginfo"],
  desc: "Informations sur le groupe",
  run: async ({ sock, jid, sender }) => {
    const g = await groupCtx(sock, jid, sender);
    if (!g.isGroup) return "Commande réservée aux groupes.";
    const { subject, participants, creation, desc } = g.meta;
    const nbAdmins = participants.filter((p) => p.admin).length;
    return (
      `*👥 ${subject}*\n` +
      `Membres : ${participants.length}\n` +
      `Admins : ${nbAdmins}\n` +
      (creation ? `Créé le : ${new Date(creation * 1000).toLocaleDateString("fr-FR")}\n` : "") +
      (desc ? `\n📝 ${desc}` : "")
    );
  },
};
