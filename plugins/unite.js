// Conversion d'unités 100 % hors ligne (table écrite en dur, aucune clé API).
const LONGUEURS = {
  km: 1000, m: 1, cm: 0.01, mm: 0.001,
  mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254,
};
const MASSES = { kg: 1000, g: 1, t: 1000000, lb: 453.59237, oz: 28.349523125 };
const VOLUMES = { l: 1, cl: 0.01, ml: 0.001, gal: 3.785411784 };
const TEMPERATURES = ["c", "f", "k"];

const ALIAS = {
  metre: "m", meter: "m", mètre: "m", kilometre: "km", kilomètre: "km",
  centimetre: "cm", centimètre: "cm", millimetre: "mm", millimètre: "mm",
  mile: "mi", yard: "yd", pied: "ft", pouce: "in",
  gramme: "g", kilogramme: "kg", kilo: "kg", livre: "lb", once: "oz",
  litre: "l", millilitre: "ml", gallon: "gal",
  celsius: "c", fahrenheit: "f", kelvin: "k",
};

const USAGE =
  "Usage : .unite <nombre> <de> <vers>\n" +
  "Ex : .unite 100 km mi  |  .unite 36 c f\n\n" +
  "📏 Longueur : km, m, cm, mm, mi, yd, ft, in\n" +
  "⚖️ Masse : kg, g, t, lb, oz\n" +
  "🌡️ Température : c, f, k\n" +
  "🧪 Volume : l, cl, ml, gal\n" +
  "💡 Pour les devises, utilise .devise";

const fmt = (n) => String(Math.round(n * 1e6) / 1e6);

function normaliser(u) {
  const bas = String(u || "").toLowerCase().trim().replace(/\.$/, "");
  return ALIAS[bas] || bas;
}

function familleDe(u) {
  if (LONGUEURS[u]) return "longueur";
  if (MASSES[u]) return "masse";
  if (VOLUMES[u]) return "volume";
  if (TEMPERATURES.includes(u)) return "temperature";
  return null;
}

function convertir(valeur, de, vers) {
  const a = normaliser(de);
  const b = normaliser(vers);
  const fa = familleDe(a);
  const fb = familleDe(b);
  if (!fa || !fb || fa !== fb) return null;

  if (fa === "temperature") {
    let celsius;
    if (a === "c") celsius = valeur;
    else if (a === "f") celsius = (valeur - 32) * (5 / 9);
    else celsius = valeur - 273.15;
    if (b === "c") return celsius;
    if (b === "f") return celsius * (9 / 5) + 32;
    return celsius + 273.15;
  }

  const table = fa === "longueur" ? LONGUEURS : fa === "masse" ? MASSES : VOLUMES;
  return (valeur * table[a]) / table[b];
}

export default {
  name: "unite",
  category: "Outils",
  desc: "Convertir des unités sans réseau (.unite 100 km mi)",
  run: async ({ args }) => {
    try {
      if (args.length < 3) return USAGE;

      const valeur = Number(String(args[0]).replace(",", "."));
      if (!Number.isFinite(valeur)) return USAGE;

      const res = convertir(valeur, args[1], args[2]);
      if (res === null) return USAGE;

      return `✅ ${fmt(valeur)} ${normaliser(args[1])} = *${fmt(res)} ${normaliser(args[2])}*`;
    } catch (e) {
      console.error("[unite]", e.message);
      return "❌ Conversion impossible, réessaie.";
    }
  },
};
