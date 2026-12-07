// Message d'accueil des nouveaux membres (envoyé par lib/moderation.js).
import { groupCtx } from "../lib/group.js";
import { lireReglage, ecrireReglage } from "../lib/reglages.js";

const OUI = ["on", "1", "oui", "actif", "active", "activer"];
const NON = ["off", "0", "non", "inactif", "inactive", "desactiver", "désactiver"];

export default {
  name: "welcome",
  category: "Groupe",
  desc: "Message d'accueil des nouveaux membres (.welcome on/off)",
  run: async ({ sock, jid, args, sender, isAdmin, PREFIX = "." }) => {
    try {
      const g = await groupCtx(sock, jid, sender);
      if (!g.isGroup) return "❌ Commande réservée aux groupes.";
      if (!(isAdmin || g.isSenderAdmin)) return "❌ Réservé aux admins du groupe.";

      const cle = `welcome:${jid}`;
      const etat = String(args[0] || "").toLowerCase();

      if (!etat) {
        const actif = !!lireReglage(cle, false);
        return (
          `👋 Welcome : ${actif ? "activé ✅" : "désactivé ❌"}\n\n` +
          `Usage : ${PREFIX}welcome on | off`
        );
      }
      if (OUI.includes(etat)) {
        ecrireReglage(cle, true);
        return "✅ Message d'accueil activé : les nouveaux membres seront salués.";
      }
      if (NON.includes(etat)) {
        ecrireReglage(cle, false);
        return "❌ Message d'accueil désactivé.";
      }
      return `Usage : ${PREFIX}welcome on | off`;
    } catch (e) {
      console.error("[welcome]", e.message);
      return "❌ Impossible de changer ce réglage, réessaie.";
    }
  },
};
