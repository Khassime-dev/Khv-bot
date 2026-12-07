// ============================================
// CITATIONS — CORAN / HADITH / HISTOIRE / LIVRE
// Coran : traduction Muhammad Hamidullah (QuranEnc)
// Hadith : Riyad as-Salihin (200 hadiths, data/hadiths-data.js)
// ============================================
import {
  HADITHS,
  HADITHS_09_25,
  HADITHS_26_50,
  HADITHS_51_100,
  HADITHS_101_150,
  HADITHS_151_200
} from "../data/hadiths-data.js";

const ALL_HADITHS = [
  ...HADITHS,
  ...HADITHS_09_25,
  ...HADITHS_26_50,
  ...HADITHS_51_100,
  ...HADITHS_101_150,
  ...HADITHS_151_200
];
import { BOOK_QUOTES } from "../data/books-data.js";
import { HISTORY_QUOTES } from "../data/history-data.js";

export const CITATIONS = {
  coran: [],

  hadith: [
    {
      id: "hadith-bukhari-6114",
      text: "Le fort n'est pas celui qui terrasse autrui, le fort, c'est celui qui maîtrise sa personne au moment de la colère.",
      reference: "Sahih Al-Bukhari 6114",
      narrator: "Abu Hurayrah",
      authenticity: "Authentique",
      source: "HadeethEnc",
      sourceUrl: "https://hadeethenc.com/fr/browse/hadith/5351",
      status: "VERIFIE"
    }
  ],

    histoire: HISTORY_QUOTES.map((h) => ({
    id: h.id,
    text: h.textFr ?? h.text,
    originalText: h.textFr ? h.text : "",
    author: h.author,
    role: h.role,
    country: h.country,
    year: h.year,
    reference: `${h.author}, ${h.context}`,
    source: "Histoire",
    status: h.status
  })),

  livre: BOOK_QUOTES.map((b) => ({ ...b })),

};

for (const h of ALL_HADITHS) {
  CITATIONS.hadith.push({
    id: `riyad-${h.id}`,
    text: h.frenchText,
    frenchText: h.frenchText,
    arabicText: h.arabicText,
    reference: h.reference,
    narrator: h.narrator,
    collection: h.collection.join(" / "),
    grade: h.grade,
    authenticity: h.authenticity,
    source: "Riyad as-Salihin",
    status: h.grade === "À vérifier" ? "A_VERIFIER" : "VERIFIE"
  });
}

if (CITATIONS.hadith.length !== 201) {
  throw new Error(`Hadiths : ${CITATIONS.hadith.length}/201 chargés`);
}

const QURAN_TRANSLATION = "french_hameedullah";
const QURAN_API = "https://quranenc.com/api/v1";

// Passages sélectionnés : [sourate, verset début, verset fin]
const CORAN_PASSAGES = [
  [1,1,7],
  [2,21,25], [2,45,46], [2,83,83],
  [2,152,157], [2,177,177], [2,186,186],
  [2,255,257], [2,261,263], [2,286,286],
  [3,8,9], [3,31,31], [3,92,92],
  [3,102,104], [3,133,136], [3,159,159],
  [3,185,185],
  [4,36,36], [4,58,58], [4,86,86], [4,135,135],
  [5,1,2], [5,8,8], [5,32,32], [5,35,35],
  [6,12,12], [6,17,18], [6,32,32],
  [7,31,31], [7,55,56], [7,156,156],
  [7,180,180], [7,199,199],
  [8,2,4], [8,46,46],
  [9,40,40], [9,51,51], [9,105,105],
  [10,57,57], [10,62,64],
  [11,114,114], [12,87,87],
  [13,11,11], [13,28,28],
  [14,7,7], [14,24,27], [14,34,34],
  [15,49,49],
  [16,90,90], [16,97,97], [16,125,125],
  [17,23,24], [17,37,37], [17,70,70],
  [17,80,82],
  [18,10,10], [18,23,24], [18,46,46],
  [19,96,96],
  [20,25,28], [20,114,114],
  [21,107,107], [22,37,37],
  [23,1,11], [23,118,118],
  [24,22,22], [24,35,37],
  [25,63,74],
  [26,80,80], [27,62,62], [28,77,77],
  [29,69,69], [30,21,21], [31,18,20],
  [33,41,41], [33,56,56], [33,70,70],
  [35,5,5], [36,82,83],
  [39,9,10], [39,53,54], [39,73,73],
  [40,60,60], [41,30,34], [42,40,43],
  [46,13,13], [49,11,13], [50,16,16],
  [51,56,56], [54,17,17], [55,13,13],
  [57,4,4], [57,20,21],
  [59,18,24], [63,9,11], [64,11,18],
  [65,2,3], [66,8,8], [67,1,2],
  [68,4,4], [73,8,10], [76,8,12],
  [87,14,15], [89,27,30], [90,4,18],
  [91,7,10], [92,5,11], [93,3,11],
  [94,5,8], [95,4,8], [96,1,5],
  [97,1,5], [99,7,8], [103,1,3],
  [107,1,7], [112,1,4], [113,1,5],
  [114,1,6]
];

const ALL_CORAN_REFERENCES = [];
for (const [sura, start, end] of CORAN_PASSAGES) {
  for (let aya = start; aya <= end; aya++) {
    ALL_CORAN_REFERENCES.push({ sura, aya });
  }
}

// Sélection déterministe de 200 références réparties sur l'ensemble.
function select200References(references) {
  if (references.length < 200) {
    throw new Error("Moins de 200 références disponibles.");
  }
  const selected = [];
  for (let i = 0; i < 200; i++) {
    const index = Math.round((i * (references.length - 1)) / 199);
    selected.push(references[index]);
  }
  return selected;
}

const SELECTED_CORAN_REFERENCES = select200References(ALL_CORAN_REFERENCES);

async function fetchQuranJSON(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Erreur QuranEnc HTTP ${response.status} (${url})`);
  }
  return response.json();
}

export async function loadCoranCitations() {
  // Version de la traduction (non bloquant si la liste est indisponible)
  let version = "";
  try {
    const list = await fetchQuranJSON(
      `${QURAN_API}/translations/list/fr?localization=fr`
    );
    const items = list.translations ?? list;
    const found = Array.isArray(items)
      ? items.find((item) => item.key === QURAN_TRANSLATION)
      : null;
    version = found?.version ?? "";
  } catch {
    version = "";
  }

  const surahNumbers = [
    ...new Set(SELECTED_CORAN_REFERENCES.map((ref) => ref.sura))
  ];

  const surahData = new Map();

  // Une requête par sourate, pas par verset.
  await Promise.all(
    surahNumbers.map(async (sura) => {
      const data = await fetchQuranJSON(
        `${QURAN_API}/translation/sura/${QURAN_TRANSLATION}/${sura}`
      );
      const verses = data.result ?? data;
      if (!Array.isArray(verses)) {
        throw new Error(`Réponse invalide pour la sourate ${sura}`);
      }
      surahData.set(sura, verses);
    })
  );

  const verified = [];

  for (const ref of SELECTED_CORAN_REFERENCES) {
    const verses = surahData.get(ref.sura);
    const verse = verses?.find((item) => Number(item.aya) === ref.aya);

    if (
      !verse ||
      typeof verse.translation !== "string" ||
      !verse.translation.trim() ||
      !verse.arabic_text
    ) {
      throw new Error(
        `Verset introuvable ou incomplet : ${ref.sura}:${ref.aya}`
      );
    }

    verified.push({
      id: `quran-${ref.sura}-${ref.aya}`,
      text: verse.translation,
      arabicText: verse.arabic_text,
      reference: `Coran ${ref.sura}:${ref.aya}`,
      translator: "Muhammad Hamidullah",
      publisher: "QuranEnc",
      source: "QuranEnc",
      sourceUrl: `https://quranenc.com/fr/browse/${QURAN_TRANSLATION}/${ref.sura}/${ref.aya}`,
      apiUrl: `${QURAN_API}/translation/aya/${QURAN_TRANSLATION}/${ref.sura}/${ref.aya}`,
      version,
      authenticity: "Texte coranique — traduction française des sens",
      footnotes: verse.footnotes ?? "",
      status: "VERIFIE"
    });
  }

  if (verified.length !== 200) {
    throw new Error(`Nombre incorrect : ${verified.length}/200`);
  }

  // Remplacement atomique de la collection.
  CITATIONS.coran.splice(0, CITATIONS.coran.length, ...verified);

  return CITATIONS.coran;
}
