// Traduction via Google Translate (gtx, sans clé) avec repli MyMemory.
const LANGUES = new Set([
  "fr", "en", "es", "de", "it", "pt", "ar", "ru", "zh", "ja", "ko",
  "tr", "nl", "pl", "uk", "hi", "id", "ms", "vi", "th", "he", "fa",
  "ur", "bn", "fi", "da", "no", "sv", "cs", "el", "ro", "hu", "bg",
  "sr", "hr", "sk", "sl", "lt", "lv", "et", "tl", "sw", "af",
]);

const USAGE =
  "Usage : .traduire <langue cible> <texte>\n" +
  "Ou : .traduire <source> <cible> <texte>\n" +
  "Ex : .traduire en bonjour  |  .traduire fr en bonjour";

async function viaGoogle(src, cible, texte) {
  const url =
    "https://translate.googleapis.com/translate_a/single?client=gtx" +
    `&sl=${encodeURIComponent(src)}&tl=${encodeURIComponent(cible)}` +
    `&dt=t&q=${encodeURIComponent(texte)}`;
  const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!r.ok) return "";
  const j = await r.json();
  if (!Array.isArray(j?.[0])) return "";
  return j[0].map((seg) => (Array.isArray(seg) ? seg[0] || "" : "")).join("");
}

async function viaMyMemory(src, cible, texte) {
  const url =
    "https://api.mymemory.translated.net/get" +
    `?q=${encodeURIComponent(texte)}&langpair=${encodeURIComponent(src)}|${encodeURIComponent(cible)}`;
  const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!r.ok) return "";
  const j = await r.json();
  return j?.responseData?.translatedText || "";
}

export default {
  name: "traduire",
  category: "Outils",
  aliases: ["trad", "translate"],
  desc: "Traduire un texte (.traduire en bonjour)",
  run: async ({ args }) => {
    try {
      if (args.length < 2) return USAGE;

      let src = "auto";
      let cible;
      let texte;

      const a0 = (args[0] || "").toLowerCase();
      const a1 = (args[1] || "").toLowerCase();
      if (args.length >= 3 && LANGUES.has(a0) && LANGUES.has(a1)) {
        src = a0;
        cible = a1;
        texte = args.slice(2).join(" ");
      } else {
        cible = a0;
        texte = args.slice(1).join(" ");
      }

      if (!texte || !cible) return USAGE;

      let sortie = "";
      try {
        sortie = await viaGoogle(src, cible, texte);
      } catch {
        sortie = "";
      }

      if (!sortie && src !== "auto") {
        try {
          sortie = await viaMyMemory(src, cible, texte);
        } catch {
          sortie = "";
        }
      }

      if (!sortie) return "Traduction indisponible (réseau).";
      return `🌐 ${sortie}`;
    } catch (e) {
      console.error("[traduire]", e.message);
      return "Traduction indisponible (réseau).";
    }
  },
};
