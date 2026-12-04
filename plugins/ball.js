const REP = ["Oui, sans doute.", "Non.", "Peut-être.", "Très probable.", "Aucune chance.", "Redemande plus tard.", "C'est certain.", "J'en doute."];

export default {
  name: "ball",
  category: "Fun",
  desc: "Poser une question à la boule magique",
  run: async ({ args }) =>
    args.length ? `🎱 ${REP[Math.floor(Math.random() * REP.length)]}` : "Pose une question : .ball Vais-je réussir ?",
};
