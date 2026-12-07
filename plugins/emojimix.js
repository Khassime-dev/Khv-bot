// Combinaison de deux emojis → image (sans clé API, sans dépendance npm).
// Primaire : URL Noto Emoji de la spec ; repli : images Emoji Kitchen de gstatic
// (certains couples n'existent que dans ce second catalogue).

// Dates des images Emoji Kitchen (les plus fréquentes d'abord).
const DATES = [
  "20240530",
  "20241021",
  "20240206",
  "20201001",
  "20231113",
  "20250130",
  "20260202",
  "20230418",
  "20250430",
  "20230803",
];

// « ☺️ » → "u263a-ufe0f" (chaque codepoint porte son préfixe u).
const codepoints = (emoji) =>
  [...emoji].map((c) => "u" + c.codePointAt(0).toString(16)).join("-");

// Probe des combinaisons Emoji Kitchen (2 sens × 10 dates, deadline 12 s).
async function chercherKuisine(e1, e2) {
  const a = codepoints(e1);
  const b = codepoints(e2);
  const debut = Date.now();
  let httpVu = false;
  let essais = 0;
  for (const [x, y] of [
    [a, b],
    [b, a],
  ]) {
    for (const d of DATES) {
      if (Date.now() - debut > 12000) break;
      essais++;
      const url =
        `https://www.gstatic.com/android/keyboard/emojikitchen/${d}/${x}/${x}_${y}.png`;
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
        httpVu = true;
        if (res.ok) return { buffer: Buffer.from(await res.arrayBuffer()) };
      } catch {
        // réseau : on continue, le verdict est donné à la fin
      }
    }
  }
  return { echec: httpVu || essais === 0 ? "introuvable" : "reseau" };
}

export default {
  name: "emojimix",
  category: "Média",
  aliases: ["emoji-mix", "mix"],
  desc: "Mélange deux emojis en une image (.emojimix 😀 🎉)",
  run: async ({ sock, jid, args, m }) => {
    if (args.length < 2) return "Usage : .emojimix 😀 🎉 (exactement deux emojis)";

    try {
      const [e1, e2] = args;
      const url =
        "https://fonts.gstatic.com/s/e/notoemoji/latest/" +
        `${encodeURIComponent(e1)}_${encodeURIComponent(e2)}/512.png`;

      let buffer = null;
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
        if (res.ok) buffer = Buffer.from(await res.arrayBuffer());
      } catch {
        return "⚠️ Réseau indisponible, réessaie plus tard.";
      }

      // Repli Emoji Kitchen si l'URL principale ne sert pas d'image (404).
      if (!buffer) {
        const suite = await chercherKuisine(e1, e2);
        if (suite.echec === "reseau") return "⚠️ Réseau indisponible, réessaie plus tard.";
        if (suite.echec) return "❌ Combinaison indisponible pour ces deux emojis.";
        buffer = suite.buffer;
      }

      await sock.sendMessage(jid, { image: buffer, caption: `✨ ${e1} + ${e2}` }, { quoted: m });
    } catch (e) {
      console.error("[emojimix]", e.message);
      return "❌ Combinaison indisponible pour ces deux emojis.";
    }
  },
};
