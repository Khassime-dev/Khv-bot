import { CITATIONS } from "../lib/citations.js";

const ICONES = { coran: "📖", hadith: "🕌", histoire: "🏛️", livre: "📚" };
const paquets = {};

function suivante(cat) {
  if (!paquets[cat]?.length) {
    paquets[cat] = [...new Set(CITATIONS[cat])].sort(() => Math.random() - 0.5);
  }
  return paquets[cat].pop();
}

const categories = () => Object.keys(ICONES).filter((c) => CITATIONS[c]?.length);

export default {
  name: "citation",
  category: "Fun",
  desc: "Citation : coran, hadith, histoire, livre (.citation nb = stock)",
  run: async ({ args, PREFIX }) => {
    const a = (args[0] || "").toLowerCase();

    if (a === "nb") {
      return categories()
        .map((c) => `${ICONES[c]} ${c} : ${new Set(CITATIONS[c]).size}`)
        .join("\n");
    }

    let cat = categories().find((c) => c === a);
    if (!cat) {
      const toutes = categories();
      cat = toutes[Math.floor(Math.random() * toutes.length)];
    }
    return `${ICONES[cat]} ${suivante(cat)}\n\n_${PREFIX}citation coran | hadith | histoire | livre_`;
  },
};
