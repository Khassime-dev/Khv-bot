// Afficher les règles du groupe (définies par .setrules).
import { groupCtx } from "../lib/group.js";
import { lireReglage } from "../lib/reglages.js";

export default {
  name: "rules",
  category: "Groupe",
  desc: "Afficher les règles du groupe",
  run: async ({ sock, jid, sender }) => {
    try {
      const g = await groupCtx(sock, jid, sender);
      if (!g.isGroup) return "❌ Commande réservée aux groupes.";

      const regles = String(lireReglage(`regles:${jid}`, "") || "").trim();
      if (!regles)
        return "Aucune règle définie. L'admin peut en définir avec .setrules <texte>.";
      return `📜 *Règles du groupe*\n\n${regles}`;
    } catch (e) {
      console.error("[rules]", e.message);
      return "❌ Impossible d'afficher les règles, réessaie.";
    }
  },
};
