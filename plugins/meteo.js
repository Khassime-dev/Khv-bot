export default {
  name: "meteo",
  category: "Outils",
  desc: "Météo d'une ville (ex : .meteo Dakar)",
  run: async ({ args }) => {
    const ville = args.join(" ") || "Dakar";
    try {
      const r = await fetch(`https://wttr.in/${encodeURIComponent(ville)}?format=j1&lang=fr`, {
        signal: AbortSignal.timeout(8000),
      });
      if (!r.ok) return "Ville introuvable.";
      const j = await r.json();
      const c = j.current_condition[0];
      const zone = j.nearest_area?.[0]?.areaName?.[0]?.value || ville;
      const ciel = c.lang_fr?.[0]?.value || c.weatherDesc?.[0]?.value || "";
      return (
        `*🌤 Météo : ${zone}*\n` +
        `🌡 ${c.temp_C}°C (ressenti ${c.FeelsLikeC}°C)\n` +
        `☁ ${ciel}\n` +
        `💧 Humidité : ${c.humidity}%\n` +
        `💨 Vent : ${c.windspeedKmph} km/h`
      );
    } catch {
      return "Service météo indisponible, réessaie plus tard.";
    }
  },
};
