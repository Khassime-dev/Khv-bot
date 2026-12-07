import { CATEGORIES, chercherCitation, citationDepuisTexte, explicationDe } from "../lib/explications.js";

const AUTEURS = ["author", "narrator", "speaker"];

function auteurSource(c) {
  const a = AUTEURS.map((k) => c[k]).find(Boolean) || "";
  const ref = c.reference || "";
  return [a, ref].filter(Boolean).join(" — ");
}

const coupure = (s, n = 320) => {
  const t = String(s || "").trim();
  return t.length > n ? t.slice(0, n) + "…" : t;
};

function formater(citation, explication) {
  const c = citation;
  const lignes = ["📖 *Explication*", "", `« ${coupure(c.text, 400)} »`, ""];
  lignes.push(`✍️ Auteur / source : ${auteurSource(c)}`);

  if (explication?.status === "A_VERIFIER") {
    lignes.push("", "⚠️ Explication non vérifiée (référence à confirmer).");
  }

  if (explication?.contexte) lignes.push("", `📜 Contexte : ${explication.contexte}`);
  if (explication?.concept) lignes.push(`💡 Concept : ${explication.concept}`);
  if (explication?.pourquoi) lignes.push(`🗣️ Pourquoi : ${explication.pourquoi}`);
  if (explication?.sens) lignes.push(`🎯 En une phrase : ${explication.sens}`);

  if (!explication?.contexte && !explication?.concept) {
    lignes.push("", "📭 Explication non rédigée pour cette citation.");
  }

  return lignes.join("\n");
}

function pasDexplication() {
  return (
    "📭 Je n'ai pas encore d'explication pour cette citation.\n" +
    "💡 Tape .citation pour en découvrir une autre."
  );
}

const USAGE =
  "Usage : .explique (en répondant à une citation)\n" +
  "ou .explique <catégorie> <n°> — ex : .explique coran 12, .explique histoire 3\n" +
  "ou .explique book-012 / hist-005";

export default {
  name: "explique",
  category: "Autres",
  desc: "Contexte et explication d'une citation (.explique en réponse, ou .explique histoire 12)",
  run: async ({ args, m }) => {
    try {
      let citation = null;
      let multiples = null;

      if (args.length >= 2 && CATEGORIES.includes(args[0].toLowerCase())) {
        // .explique coran 12
        const r = chercherCitation(args[0].toLowerCase(), args[1]);
        if (r?.citation) citation = r.citation;
        else if (r?.multiples) multiples = r.multiples;
      } else if (args.length === 1) {
        const a = args[0].toLowerCase();
        if (CATEGORIES.includes(a)) return `Précise le numéro : .${a}… → ${USAGE}`;
        const r = chercherCitation(null, args[0]);
        if (r?.citation) citation = r.citation;
        else if (r?.multiples) multiples = r.multiples;
      } else if (args.length > 1) {
        return USAGE;
      } else {
        // Sans argument : on regarde le message cité.
        const ctx = m?.message?.extendedTextMessage?.contextInfo;
        const cite = ctx?.quotedMessage;
        const texteCite =
          cite?.conversation ||
          cite?.extendedTextMessage?.text ||
          cite?.imageMessage?.caption ||
          "";
        if (!texteCite) return `Réponds à une citation avec .explique.\n${USAGE}`;
        citation = citationDepuisTexte(texteCite);
        if (!citation) return `Je ne reconnais pas la citation citée.\n${USAGE}`;
      }

      if (multiples) {
        return (
          "🔢 Plusieurs citations correspondent :\n" +
          multiples.slice(0, 10).map((c) => `• ${c.id} — ${coupure(c.text, 60)}`).join("\n") +
          `\nPrécise : .explique ${multiples[0].id}`
        );
      }
      if (!citation) return `Aucune citation trouvée.\n${USAGE}`;

      const explication = explicationDe(categoryDe(citation), citation.id);
      if (!explication) return pasDexplication();

      return formater(citation, explication);
    } catch (e) {
      console.error("[explique]", e.message);
      return "❌ Impossible de charger l'explication, réessaie.";
    }
  },
};

// Catégorie d'une citation d'après son id (hist-…, book-…, quran-…, riyad-…).
function categoryDe(c) {
  const id = String(c.id || "");
  if (id.startsWith("hist-")) return "histoire";
  if (id.startsWith("book-")) return "livre";
  if (id.startsWith("quran-")) return "coran";
  if (id.startsWith("riyad-") || id.startsWith("hadith-")) return "hadith";
  return "";
}
