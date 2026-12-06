import { lireReglage, ecrireReglage } from "../lib/reglages.js";

export default {
  name: "status",
  category: "Outils",
  desc: "Lecture auto des statuts (on / off)",
  admin: true,
  run: async ({ args, PREFIX }) => {
    const a = (args[0] || "").toLowerCase();
    if (a === "on" || a === "off") {
      ecrireReglage("statusAuto", a === "on");
      return a === "on"
        ? "✅ Lecture automatique des statuts activée."
        : "⛔ Lecture automatique des statuts désactivée.";
    }
    const etat = lireReglage("statusAuto") ? "activée" : "désactivée";
    return `Lecture automatique des statuts : ${etat}\nUtilise ${PREFIX}status on ou ${PREFIX}status off`;
  },
};
