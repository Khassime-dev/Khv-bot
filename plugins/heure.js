export default {
  name: "heure",
  category: "Outils",
  desc: "Date et heure (ex : .heure Europe/Paris)",
  run: async ({ args }) => {
    const tz = args[0] || "Africa/Dakar";
    try {
      const txt = new Date().toLocaleString("fr-FR", { timeZone: tz, dateStyle: "full", timeStyle: "short" });
      return `🕒 ${txt}\n(${tz})`;
    } catch {
      return "Fuseau invalide. Exemple : .heure Europe/Paris";
    }
  },
};
