// Hadith du jour : tiré de la collection CITATIONS.hadith (aucune citation inventée).
import { CITATIONS } from "../lib/citations.js";

export default {
  name: "hadithjour",
  category: "Islam",
  desc: "Le hadith du jour (texte + référence)",
  run: async () => {
    try {
      const liste = (CITATIONS.hadith || []).filter((c) => c?.text);
      if (!liste.length) return "Aucun hadith disponible pour l'instant.";

      const index = Math.floor(Date.now() / 86400000) % liste.length;
      const h = liste[index];

      const lignes = [`📖 *Hadith du jour*`, "", `« ${h.text} »`, ""];
      if (h.reference) lignes.push(`📚 ${h.reference}`);
      lignes.push("", "💡 Tape .citation pour en découvrir un autre.");

      return lignes.join("\n");
    } catch (e) {
      console.error("[hadithjour]", e.message);
      return "❌ Hadith indisponible, réessaie.";
    }
  },
};
