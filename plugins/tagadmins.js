// Appeler les admins du groupe avec mention.
import { groupCtx } from "../lib/group.js";

export default {
  name: "tagadmins",
  category: "Groupe",
  desc: "Mentionner tous les admins du groupe",
  run: async ({ sock, jid, sender, isAdmin }) => {
    try {
      const g = await groupCtx(sock, jid, sender);
      if (!g.isGroup) return "❌ Commande réservée aux groupes.";
      if (!(isAdmin || g.isSenderAdmin)) return "❌ Réservé aux admins du groupe.";

      const cibles = [
        ...new Set(
          g.meta.participants.filter((p) => p.admin).map((p) => p.id).filter(Boolean)
        ),
      ];
      if (!cibles.length) return "❌ Aucun admin trouvé dans ce groupe.";

      const texte =
        `📢 *Appel des admins*\n\n` +
        cibles.map((i) => `@${String(i).split("@")[0]}`).join(" ");
      await sock.sendMessage(jid, { text: texte, mentions: cibles });
    } catch (e) {
      console.error("[tagadmins]", e.message);
      return "❌ Impossible de mentionner les admins, réessaie.";
    }
  },
};
