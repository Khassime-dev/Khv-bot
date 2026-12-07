// Antispam : coupe les floods de messages dans le groupe.
import { groupCtx } from "../lib/group.js";
import { lireReglage, ecrireReglage } from "../lib/reglages.js";

const OUI = ["on", "1", "oui", "actif", "active", "activer"];
const NON = ["off", "0", "non", "inactif", "inactive", "desactiver", "désactiver"];

export default {
  name: "antispam",
  category: "Groupe",
  desc: "Limiter le flood de messages (.antispam on/off)",
  run: async ({ sock, jid, args, sender, isAdmin, PREFIX = "." }) => {
    try {
      const g = await groupCtx(sock, jid, sender);
      if (!g.isGroup) return "❌ Commande réservée aux groupes.";
      if (!(isAdmin || g.isSenderAdmin)) return "❌ Réservé aux admins du groupe.";

      const cle = `antispam:${jid}`;
      const etat = String(args[0] || "").toLowerCase();

      if (!etat) {
        const actif = !!lireReglage(cle, false);
        return (
          `🛑 Antispam : ${actif ? "actif ✅" : "inactif ❌"}\n\n` +
          `Usage : ${PREFIX}antispam on | off`
        );
      }
      if (OUI.includes(etat)) {
        ecrireReglage(cle, true);
        return "✅ Antispam activé : les floods de messages seront supprimés.";
      }
      if (NON.includes(etat)) {
        ecrireReglage(cle, false);
        return "❌ Antispam désactivé.";
      }
      return `Usage : ${PREFIX}antispam on | off`;
    } catch (e) {
      console.error("[antispam]", e.message);
      return "❌ Impossible de changer ce réglage, réessaie.";
    }
  },
};
