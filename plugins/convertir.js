// Conversion d'unités (offline) ou de devises (API gratuite, sans clé).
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

const DEVISES = new Set([
  "usd", "eur", "gbp", "jpy", "cad", "chf", "cny", "xof", "xaf",
  "inr", "mad", "dzd", "tnd", "ron", "sek", "nok", "dkk", "try",
  "rub", "brl", "zar", "krw", "aud", "nzd", "sgd", "aed", "egp",
]);

const USAGE =
  "Usage : .convertir <nombre> <de> <vers>\n" +
  "Ex : .convertir 100 km mi  |  .convertir 10 usd eur\n\n" +
  "📏 Longueur : km, m, cm, mm, mi, yd, ft, in\n" +
  "⚖️ Masse : kg, g, t, lb, oz\n" +
  "🌡️ Température : c, f, k\n" +
  "🧪 Volume : l, cl, ml, gal\n" +
  "💱 Devise : usd, eur, gbp, jpy, cad, chf, cny, xof…";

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

function convertirHorsLigne(valeur, de, vers) {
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

async function convertirDevise(valeur, de, vers) {
  const r = await fetch("https://open.er-api.com/v6/latest/USD", {
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) return null;
  const j = await r.json();
  const taux = j?.rates;
  if (!taux) return null;
  const cible = vers.toUpperCase();
  const source = de.toUpperCase();
  if (!taux[cible] || !taux[source]) return null;
  if (source === "USD") return valeur * taux[cible];
  return (valeur / taux[source]) * taux[cible];
}

export default {
  name: "convertir",
  category: "Outils",
  aliases: ["conv"],
  desc: "Convertir des unités ou des devises (.convertir 100 km mi)",
  run: async ({ args }) => {
    try {
      if (args.length < 3) return USAGE;

      const valeur = Number(String(args[0]).replace(",", "."));
      if (!Number.isFinite(valeur)) return USAGE;

      const de = normaliser(args[1]);
      const vers = normaliser(args[2]);
      const devises = DEVISES.has(de) && DEVISES.has(vers);

      if (devises) {
        const res = await convertirDevise(valeur, de, vers);
        if (res === null) {
          return "💱 Conversion de devise indisponible (réseau), réessaie plus tard.";
        }
        return `💱 ${fmt(valeur)} ${de.toUpperCase()} = *${fmt(res)} ${vers.toUpperCase()}*`;
      }

      const res = convertirHorsLigne(valeur, de, vers);
      if (res === null) return USAGE;
      return `✅ ${fmt(valeur)} ${de} = *${fmt(res)} ${vers}*`;
    } catch (e) {
      console.error("[convertir]", e.message);
      return "❌ Conversion impossible (réseau ou unité inconnue).";
    }
  },
};
