// Compliment au hasard, avec le prénom de l'appelant (pushName) si dispo.
const COMPLIMENTS = [
  "Tu as un vrai sens de l'humour, c'est précieux !",
  "Ton sourire rend les journées plus douces.",
  "Tu écoutes vraiment les autres, et ça se sent.",
  "Tu es fiable : on peut compter sur toi.",
  "Ta créativité déborde à chaque fois.",
  "Tu as le don de mettre les gens à l'aise.",
  "Ton énergie est contagieuse, en bien !",
  "Tu es toujours là pour aider, sans rien attendre en retour.",
  "Tes idées donnent envie d'avancer.",
  "Tu as un cœur grand comme ça.",
  "Rien ne t'arrête quand tu te fixes un objectif.",
  "Ta bonne humeur est un vrai cadeau pour le groupe.",
  "Tu sais dire les mots justes au bon moment.",
  "Tu rends le monde un peu plus gentil.",
];

export default {
  name: "compliment",
  category: "Fun",
  desc: "Un compliment bienveillant au hasard (.compliment)",
  run: async ({ jid, m }) => {
    try {
      const texte = COMPLIMENTS[Math.floor(Math.random() * COMPLIMENTS.length)];
      const nom = typeof m?.pushName === "string" ? m.pushName.trim() : "";
      return `💖 ${nom ? `${nom}, ${texte[0].toLowerCase()}${texte.slice(1)}` : texte}`;
    } catch (e) {
      console.error("[compliment]", e.message);
      return "❌ Impossible de trouver un compliment.";
    }
  },
};
