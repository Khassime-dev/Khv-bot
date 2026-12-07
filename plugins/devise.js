// Conversion de devises via API gratuite (open.er-api.com, sans clé).
const DEVISES = [
  "usd", "eur", "gbp", "jpy", "cad", "chf", "cny", "xof", "xaf",
  "inr", "mad", "dzd", "tnd", "ron", "sek", "nok", "dkk", "try",
  "rub", "brl", "zar", "krw", "aud", "nzd", "sgd", "aed", "egp",
];

const USAGE =
  "Usage : .devise <montant> <de> <vers>\n" +
  "Ex : .devise 100 usd eur\n" +
  `Devises : ${DEVISES.join(", ")}…`;

const fmt = (n) => String(Math.round(n * 1e6) / 1e6);

export default {
  name: "devise",
  category: "Outils",
  desc: "Convertir un montant entre devises (.devise 100 usd eur)",
  run: async ({ args }) => {
    try {
      if (args.length < 3) return USAGE;

      const montant = Number(String(args[0]).replace(",", "."));
      if (!Number.isFinite(montant)) return USAGE;

      const de = String(args[1]).toLowerCase();
      const vers = String(args[2]).toLowerCase();

      const r = await fetch("https://open.er-api.com/v6/latest/USD", {
        signal: AbortSignal.timeout(10000),
      });
      if (!r.ok) return "💱 Taux indisponible (réseau), réessaie plus tard.";

      const j = await r.json();
      const taux = j?.rates;
      if (!taux) return "💱 Taux indisponible (réseau), réessaie plus tard.";

      const source = de.toUpperCase();
      const cible = vers.toUpperCase();
      if (!taux[source] || !taux[cible]) {
        return `Devise introuvable (ex : usd, eur, gbp, jpy…).`;
      }

      const res =
        source === "USD"
          ? montant * taux[cible]
          : (montant / taux[source]) * taux[cible];

      return `💱 ${fmt(montant)} ${source} = *${fmt(res)} ${cible}*`;
    } catch (e) {
      console.error("[devise]", e.message);
      return "💱 Taux indisponible (réseau), réessaie plus tard.";
    }
  },
};
