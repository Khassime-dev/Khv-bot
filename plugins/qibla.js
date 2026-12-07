// Orientation de la qibla vers La Kaaba — géoloc IP ou coordonnées saisies.
const KAABA_LAT = 21.4225;
const KAABA_LON = 39.8262;

const POINTS = [
  "Nord", "Nord-Est", "Est", "Sud-Est",
  "Sud", "Sud-Ouest", "Ouest", "Nord-Ouest",
];

const AIDE = "Précise tes coordonnées : .qibla 48.85 2.35";

function azimuth(lat, lon) {
  const rad = Math.PI / 180;
  const phi1 = lat * rad;
  const phi2 = KAABA_LAT * rad;
  const dLambda = (KAABA_LON - lon) * rad;
  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
  let deg = (Math.atan2(y, x) * 180) / Math.PI;
  if (deg < 0) deg += 360;
  return deg;
}

export default {
  name: "qibla",
  category: "Islam",
  desc: "Direction de la qibla (.qibla ou .qibla <lat> <lon>)",
  run: async ({ args }) => {
    try {
      let lat;
      let lon;
      let lieu = "";

      if (args.length >= 2) {
        lat = Number(String(args[0]).replace(",", "."));
        lon = Number(String(args[1]).replace(",", "."));
        if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
          return `Coordonnées invalides.\n${AIDE}`;
        }
      } else if (args.length === 0) {
        const r = await fetch("https://ipwho.is/", { signal: AbortSignal.timeout(10000) });
        if (r.ok) {
          const j = await r.json();
          if (j?.success !== false && Number.isFinite(j?.latitude) && Number.isFinite(j?.longitude)) {
            lat = j.latitude;
            lon = j.longitude;
            lieu = [j.city, j.country].filter(Boolean).join(", ");
          }
        }
        if (lat === undefined) return AIDE;
      } else {
        return `Usage : .qibla  ou  .qibla <lat> <lon>\n${AIDE}`;
      }

      const deg = azimuth(lat, lon);
      const point = POINTS[Math.round(deg / 45) % 8];

      return (
        `🧭 *Qibla*` +
        (lieu ? `\n📍 ${lieu} (${lat}, ${lon})` : `\n📍 (${lat}, ${lon})`) +
        `\n🎯 Orientation : *${Math.round(deg)}°* — ${point}` +
        `\n🕋 Direction de La Kaaba`
      );
    } catch (e) {
      console.error("[qibla]", e.message);
      return AIDE;
    }
  },
};
