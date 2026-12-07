import { CITATIONS } from "../lib/citations.js";

const paquets = {};

function liste(cle) {
  const toutes =
    cle === "tout" ? Object.values(CITATIONS).flat() : CITATIONS[cle] || [];
  // Les citations non vérifiées ne sont jamais envoyées
  return toutes.filter((c) => c.status !== "A_VERIFIER");
}

function suivante(cle) {
  const source = liste(cle);
  if (!source.length) return null;
  if (!paquets[cle]?.length) {
    paquets[cle] = [...source].sort(() => Math.random() - 0.5);
  }
  return paquets[cle].pop();
}

function formater(c) {
  const lignes = [];

  if (c.arabicText) lignes.push(`📖 ${c.arabicText}`, "");
  lignes.push(`« ${c.text} »`, "");
  lignes.push(`📚 ${c.reference}`);

  if (c.narrator) lignes.push(`Rapporté par : ${c.narrator}`);
  if (c.collection) lignes.push(`Recueil : ${c.collection}`);
  if (c.grade) lignes.push(`Grade : ${c.grade}`);
  if (c.authenticity && !c.arabicText) lignes.push(`Authenticité : ${c.authenticity}`);
  if (c.translator) lignes.push(`Traduction : ${c.translator}`);
  if (c.source && !String(c.reference).includes(c.source)) {
    lignes.push(`Source : ${c.source}`);
  }
  if (c.sourceUrl) lignes.push(`🔗 ${c.sourceUrl}`);

  return lignes.join("\n");
}

const TYPES = ["coran", "hadith", "histoire", "livre"];

export default {
  name: "citation",
  category: "Autres",
  desc: "Une citation au hasard (.citation coran | hadith | histoire | livre | nb)",
  run: async ({ args }) => {
    const choix = (args[0] || "").toLowerCase();

    if (choix === "nb") {
      return (
        "📚 Citations en stock :\n" +
        TYPES.map((t) => `• ${t} : ${liste(t).length}`).join("\n")
      );
    }

    const cle = TYPES.includes(choix) ? choix : "tout";

    if (choix && cle === "tout") {
      return "Utilise : .citation, .citation coran, .citation hadith, .citation histoire, .citation livre ou .citation nb";
    }

    const citation = suivante(cle);

    if (!citation) {
      return cle === "tout"
        ? "⏳ Les citations ne sont pas encore chargées."
        : `📭 Aucune citation « ${cle} » pour le moment.`;
    }

    return `${formater(citation)}\n\n💡 Tape .explique pour le contexte.`;
  },
};
