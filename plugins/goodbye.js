// Message d'au revoir des membres qui quittent (envoyé par lib/moderation.js).
import { groupCtx } from "../lib/group.js";
import { lireReglage, ecrireReglage } from "../lib/reglages.js";

const OUI = ["on", "1", "oui", "actif", "active", "activer"];
const NON = ["off", "0", "non", "inactif", "inactive", "desactiver", "désactiver"];

export default {
  name: "goodbye",
  category: "Groupe",
  desc: "Message d'au revoir des membres partants (.goodbye on/off)",
  run: async ({ sock, jid, args, sender, isAdmin, PREFIX = "." }) => {
    try {
      const g = await groupCtx(sock, jid, sender);
      if (!g.isGroup) return "❌ Commande réservée aux groupes.";
      if (!(isAdmin || g.isSenderAdmin)) return "❌ Réservé aux admins du groupe.";

      const cle = `goodbye:${jid}`;
      const etat = String(args[0] || "").toLowerCase();

      if (!etat) {
        const actif = !!lireReglage(cle, false);
        return (
          `👋 Goodbye : ${actif ? "activé ✅" : "désactivé ❌"}\n\n` +
          `Usage : ${PREFIX}goodbye on | off`
        );
      }
      if (OUI.includes(etat)) {
        ecrireReglage(cle, true);
        return "✅ Message d'au revoir activé : les membres partants seront salués.";
      }
      if (NON.includes(etat)) {
        ecrireReglage(cle, false);
        return "❌ Message d'au revoir désactivé.";
      }
      return `Usage : ${PREFIX}goodbye on | off`;
    } catch (e) {
      console.error("[goodbye]", e.message);
      return "❌ Impossible de changer ce réglage, réessaie.";
    }
  },
};
