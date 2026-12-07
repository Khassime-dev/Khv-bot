// Horaires de prière via Aladhan (API gratuite, sans clé).
export default {
  name: "priere",
  category: "Islam",
  aliases: ["adhan"],
  desc: "Horaires de prière d'une ville (.priere Paris France)",
  run: async ({ args }) => {
    if (args.length < 2) {
      return "Usage : .priere <ville> <pays>\nEx : .priere Paris France";
    }

    try {
      const ville = args[0];
      const pays = args.slice(1).join(" ");
      const url =
        "https://api.aladhan.com/v1/timingsByCity" +
        `?city=${encodeURIComponent(ville)}&country=${encodeURIComponent(pays)}&method=2`;

      const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
      if (!r.ok) return "Horaires indisponibles (réseau).";

      const j = await r.json();
      const t = j?.data?.timings;
      if (!t) return "Horaires indisponibles (réseau).";

      const date = j?.data?.date?.readable || "";
      const propre = (v) => String(v || "").split(" ")[0];

      return (
        `🕌 *Prière à ${ville} (${pays})*` +
        (date ? `\n📅 ${date}` : "") +
        `\n🌅 Fajr : ${propre(t.Fajr)}` +
        `\n☀️ Dhuhr : ${propre(t.Dhuhr)}` +
        `\n🌇 Asr : ${propre(t.Asr)}` +
        `\n🌆 Maghrib : ${propre(t.Maghrib)}` +
        `\n🌙 Isha : ${propre(t.Isha)}`
      );
    } catch (e) {
      console.error("[priere]", e.message);
      return "Horaires indisponibles (réseau).";
    }
  },
};
