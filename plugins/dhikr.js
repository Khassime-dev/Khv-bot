// Rappel simple des dhikr courants (pratique courante, sans citation ni source).
const DHIKR = [
  {
    arabe: "سُبْحَانَ اللهِ",
    translitteration: "SubhanAllah",
    sens: "Gloire à Allah",
    repetition: 33,
  },
  {
    arabe: "الْحَمْدُ لِلَّهِ",
    translitteration: "Alhamdulillah",
    sens: "Louange à Allah",
    repetition: 33,
  },
  {
    arabe: "اللهُ أَكْبَرُ",
    translitteration: "Allahu Akbar",
    sens: "Allah est le Plus Grand",
    repetition: 34,
  },
  {
    arabe: "لَا إِلَهَ إِلَّا اللهُ",
    translitteration: "La ilaha illa Allah",
    sens: "Il n'y a de divinité qu'Allah",
    repetition: 100,
  },
];

export default {
  name: "dhikr",
  category: "Islam",
  aliases: ["zikr"],
  desc: "Liste des dhikr courants et leurs répétitions (.dhikr)",
  run: async () => {
    try {
      const lignes = ["📿 *Dhikr courants*", ""];
      for (const d of DHIKR) {
        lignes.push(`${d.arabe}`);
        lignes.push(`• ${d.translitteration} — ${d.sens} (×${d.repetition})`);
        lignes.push("");
      }
      lignes.push("💡 Simple rappel de pratique : récite à ton rythme.");
      return lignes.join("\n");
    } catch (e) {
      console.error("[dhikr]", e.message);
      return "❌ Affichage indisponible, réessaie.";
    }
  },
};
