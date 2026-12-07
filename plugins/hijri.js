// Conversion grégorien → hégirienne via Aladhan (API gratuite, sans clé).
const USAGE = "Usage : .hijri  ou  .hijri <jj/mm/aaaa>\nEx : .hijri 25/12/2025";

const MAISONS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

export default {
  name: "hijri",
  category: "Islam",
  aliases: ["hijrien", "hegire"],
  desc: "Date hégirienne du jour ou d'une date (.hijri 25/12/2025)",
  run: async ({ args }) => {
    try {
      let jj;
      let mm;
      let aaaa;

      if (!args.length) {
        const d = new Date();
        jj = d.getDate();
        mm = d.getMonth() + 1;
        aaaa = d.getFullYear();
      } else {
        const m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/.exec(args[0]);
        if (!m) return USAGE;
        jj = Number(m[1]);
        mm = Number(m[2]);
        aaaa = Number(m[3]);
        if (mm < 1 || mm > 12 || jj < 1 || jj > 31) return USAGE;
      }

      const dateFr = `${String(jj).padStart(2, "0")}/${String(mm).padStart(2, "0")}/${aaaa}`;
      const url = `https://api.aladhan.com/v1/gToH?date=${jj}-${mm}-${aaaa}`;

      const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
      if (!r.ok) return "Conversion indisponible (réseau).";

      const j = await r.json();
      const h = j?.data?.hijri;
      if (!h?.day || !h?.month || !h?.year) return "Conversion indisponible (réseau).";

      const mois = h.month?.en || "";
      return (
        `🌙 *Date hégirienne*` +
        `\n📅 ${h.day} ${mois} ${h.year}` +
        `\nGregorien : ${dateFr} (${jj} ${MAISONS[mm - 1]} ${aaaa})`
      );
    } catch (e) {
      console.error("[hijri]", e.message);
      return "Conversion indisponible (réseau).";
    }
  },
};
