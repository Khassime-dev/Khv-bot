// Antilien : empêche les non-admins de poster des liens dans le groupe.
import { groupCtx } from "../lib/group.js";
import { lireReglage, ecrireReglage } from "../lib/reglages.js";

const OUI = ["on", "1", "oui", "actif", "active", "activer"];
const NON = ["off", "0", "non", "inactif", "inactive", "desactiver", "désactiver"];

export default {
  name: "antilink",
  category: "Groupe",
  desc: "Bloquer les liens des non-admins (.antilink on/off)",
  run: async ({ sock, jid, args, sender, isAdmin, PREFIX = "." }) => {
    try {
      const g = await groupCtx(sock, jid, sender);
      if (!g.isGroup) return "❌ Commande réservée aux groupes.";
      if (!(isAdmin || g.isSenderAdmin)) return "❌ Réservé aux admins du groupe.";

      const cle = `antilink:${jid}`;
      const etat = String(args[0] || "").toLowerCase();

      if (!etat) {
        const actif = !!lireReglage(cle, false);
        return (
          `🔗 Antilien : ${actif ? "actif ✅" : "inactif ❌"}\n\n` +
          `Usage : ${PREFIX}antilink on | off`
        );
      }
      if (OUI.includes(etat)) {
        ecrireReglage(cle, true);
        return "✅ Antilien activé : les liens envoyés par les non-admins seront supprimés.";
      }
      if (NON.includes(etat)) {
        ecrireReglage(cle, false);
        return "❌ Antilien désactivé.";
      }
      return `Usage : ${PREFIX}antilink on | off`;
    } catch (e) {
      console.error("[antilink]", e.message);
      return "❌ Impossible de changer ce réglage, réessaie.";
    }
  },
};
