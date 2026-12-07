// Remettre à zéro les avertissements d'un membre (ou de tous).
import { groupCtx, getTargets } from "../lib/group.js";
import { lireReglage, ecrireReglage } from "../lib/reglages.js";

export default {
  name: "resetwarn",
  category: "Groupe",
  desc: "Réinitialiser les avertissements (.resetwarn <mention> | all)",
  run: async ({ sock, jid, args, sender, isAdmin, m, PREFIX = "." }) => {
    try {
      const g = await groupCtx(sock, jid, sender);
      if (!g.isGroup) return "❌ Commande réservée aux groupes.";
      if (!(isAdmin || g.isSenderAdmin)) return "❌ Réservé aux admins du groupe.";

      const cle = `warns:${jid}`;
      const premier = String(args[0] || "").toLowerCase();

      if (premier === "all" || premier === "tous") {
        ecrireReglage(cle, {});
        return "✅ Tous les avertissements du groupe ont été remis à zéro.";
      }

      const cibles = getTargets(m);
      if (!cibles.length)
        return `❌ Mentionne un membre, réponds à son message, ou tape ${PREFIX}resetwarn all`;

      const warns = { ...(lireReglage(cle, {}) || {}) };
      let compte = 0;
      for (const cible of cibles) {
        const num = String(cible).split("@")[0].split(":")[0];
        if (warns[num] !== undefined) {
          delete warns[num];
          compte++;
        }
      }
      ecrireReglage(cle, warns);

      return compte
        ? `✅ Avertissement(s) remis à zéro pour ${compte} membre(s).`
        : "ℹ️ Aucun avertissement enregistré pour ce membre.";
    } catch (e) {
      console.error("[resetwarn]", e.message);
      return "❌ Impossible de remettre à zéro, réessaie.";
    }
  },
};
