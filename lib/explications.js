// Accès aux explications des citations (data/explications.js) et résolution
// d'une citation à partir des arguments de .explique ou du message cité.
import EXPLICATIONS from "../data/explications.js";
import { CITATIONS } from "./citations.js";

export const CATEGORIES = ["coran", "hadith", "histoire", "livre"];

// Explication d'une citation précise, ou null.
export function explicationDe(cle, id) {
  return EXPLICATIONS[cle]?.[id] || null;
}

function toutes() {
  return Object.values(CITATIONS).flat();
}

// Trouve la citation dont le texte correspond au message cité (.explique en
// réponse) : on lit « … » puis la ligne 📚 référence.
export function citationDepuisTexte(texte) {
  const brut = String(texte || "");
  const cite = brut.match(/«\s*([\s\S]*?)\s*»/);
  const texteCite = cite ? cite[1].trim() : "";
  if (texteCite) {
    const trouve = toutes().find((c) => String(c.text || "").trim() === texteCite);
    if (trouve) return trouve;
  }
  const ref = (brut.match(/^📚\s*(.+)$/m) || [])[1]?.trim();
  if (ref) {
    const trouve = toutes().find((c) => String(c.reference || "").trim() === ref);
    if (trouve) return trouve;
  }
  return null;
}

// .explique coran 12 / .explique hist-005 / .explique 12
// → { citation } | { multiples } | null
export function chercherCitation(cle, arg) {
  const category = cle && CATEGORIES.includes(cle) ? cle : null;
  const liste = category ? CITATIONS[category] || [] : toutes();
  const a = String(arg || "").trim();
  if (!a || !liste.length) return null;

  // 1) id exact : hist-012, book-012, quran-2-255…
  let c = liste.find((x) => String(x.id).toLowerCase() === a.toLowerCase());
  if (c) return { citation: c };

  // 2) coran sourate:verset
  if (/^\d+:\d+$/.test(a)) {
    const [s, v] = a.split(":");
    c = liste.find((x) => x.id === `quran-${s}-${v}`);
    return c ? { citation: c } : null;
  }

  const n = a.replace(/\D/g, "");
  if (!n) return null;
  const pad = n.padStart(3, "0");

  // 3) coran : sourate seule (« coran 12 » → quran-12-…)
  if (!category || category === "coran") {
    const parSourate = liste.filter((x) => String(x.id).startsWith(`quran-${n}-`));
    if (parSourate.length === 1) return { citation: parSourate[0] };
    if (parSourate.length > 1) return { multiples: parSourate };
  }

  // 4) numéro segment d'id : hist-012, riyad-12, book-007…
  const parNumero = liste.filter((x) =>
    String(x.id)
      .split("-")
      .some((p) => p === n || p === pad)
  );
  if (parNumero.length === 1) return { citation: parNumero[0] };
  if (parNumero.length > 1) return { multiples: parNumero };
  return null;
}
