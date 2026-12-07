// Renommer le groupe (« setname » est déjà pris par le bot lui-même).
import { groupCtx } from "../lib/group.js";

export default {
  name: "renommer",
  category: "Groupe",
  aliases: ["setnom", "rename", "setsubject"],
  desc: "Changer le nom du groupe (.renommer <nouveau nom>)",
  run: async ({ sock, jid, args, sender, isAdmin, PREFIX = "." }) => {
    try {
      const g = await groupCtx(sock, jid, sender);
      if (!g.isGroup) return "❌ Commande réservée aux groupes.";
      if (!(isAdmin || g.isSenderAdmin)) return "❌ Réservé aux admins du groupe.";
      if (!g.isBotAdmin) return "❌ Je dois être admin du groupe pour faire ça.";

      const nom = args.join(" ").trim();
      if (!nom) return `❌ Écris le nouveau nom : ${PREFIX}renommer <nouveau nom>`;

      await sock.groupUpdateSubject(jid, nom);
      return `✅ Nom du groupe modifié : ${nom}`;
    } catch (e) {
      console.error("[renommer]", e.message);
      return "❌ Impossible de renommer le groupe, réessaie.";
    }
  },
};
