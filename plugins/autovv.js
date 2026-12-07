import { lireReglage, ecrireReglage } from "../lib/reglages.js";

const OUI = ["on", "1", "oui", "actif", "active", "activer"];
const NON = ["off", "0", "non", "inactif", "inactive", "desactiver", "désactiver"];

export default {
  name: "autovv",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Capture auto des messages vue unique vers l'owner (.autovv on/off)",
  run: async ({ args }) => {
    try {
      const actuel = !!lireReglage("autovv", true);
      const etat = (args[0] || "").toLowerCase();

      if (!etat) {
        return (
          `👁️ Vue unique automatique : ${actuel ? "activée ✅" : "désactivée ❌"}\n\n` +
          `Usage : .autovv on | off\n` +
          `Quand elle est activée, chaque photo/vidéo/vocal à vue unique reçu est envoyé ici (jamais dans le groupe d'origine).`
        );
      }
      if (OUI.includes(etat)) {
        ecrireReglage("autovv", true);
        return "✅ Vue unique automatique activée : les médias à vue unique reçus seront envoyés ici.";
      }
      if (NON.includes(etat)) {
        ecrireReglage("autovv", false);
        return "❌ Vue unique automatique désactivée (.vv reste utilisable en réponse).";
      }
      return "Usage : .autovv on | off";
    } catch (e) {
      console.error("[autovv]", e.message);
      return "❌ Impossible de changer ce réglage, réessaie.";
    }
  },
};
