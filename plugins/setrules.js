// Définir les règles du groupe (effacement avec "clear").
import { groupCtx } from "../lib/group.js";
import { ecrireReglage } from "../lib/reglages.js";

export default {
  name: "setrules",
  category: "Groupe",
  desc: "Définir les règles du groupe (.setrules <texte> ou clear)",
  run: async ({ sock, jid, args, sender, isAdmin, PREFIX = "." }) => {
    try {
      const g = await groupCtx(sock, jid, sender);
      if (!g.isGroup) return "❌ Commande réservée aux groupes.";
      if (!(isAdmin || g.isSenderAdmin)) return "❌ Réservé aux admins du groupe.";

      const texte = args.join(" ").trim();
      if (!texte)
        return `❌ Écris les règles : ${PREFIX}setrules <texte> (ou ${PREFIX}setrules clear pour effacer).`;

      if (/^clear$/i.test(texte)) {
        ecrireReglage(`regles:${jid}`, "");
        return "✅ Règles du groupe effacées.";
      }
      ecrireReglage(`regles:${jid}`, texte);
      return "✅ Règles du groupe enregistrées.";
    } catch (e) {
      console.error("[setrules]", e.message);
      return "❌ Impossible d'enregistrer les règles, réessaie.";
    }
  },
};
