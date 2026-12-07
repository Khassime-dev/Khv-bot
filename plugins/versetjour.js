// Verset du jour : tiré de la collection CITATIONS.coran (chargée au démarrage).
import { CITATIONS } from "../lib/citations.js";

export default {
  name: "versetjour",
  category: "Islam",
  desc: "Le verset du jour (texte + sourate/verset)",
  run: async () => {
    try {
      const liste = (CITATIONS.coran || []).filter((c) => c?.text);
      if (!liste.length) return "Aucun verset disponible pour l'instant.";

      const index = Math.floor(Date.now() / 86400000) % liste.length;
      const v = liste[index];

      const reference = v.reference || v.id || "";
      const lignes = [`📖 *Verset du jour*`, "", `« ${v.text} »`, ""];
      if (reference) lignes.push(`📚 ${reference}`);
      lignes.push("", "💡 Tape .citation pour en découvrir un autre.");

      return lignes.join("\n");
    } catch (e) {
      console.error("[versetjour]", e.message);
      return "❌ Verset indisponible, réessaie.";
    }
  },
};
