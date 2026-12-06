import { BLAGUES } from "../lib/blagues.js";

const toutes = [...new Set(BLAGUES)];
let paquet = [];

function suivante() {
  if (!paquet.length) paquet = [...toutes].sort(() => Math.random() - 0.5);
  return paquet.pop();
}

console.log("Blagues disponibles :", toutes.length);

export default {
  name: "blague",
  category: "Fun",
  desc: "Une blague au hasard (.blague nb = nombre de blagues)",
  run: async ({ args }) => {
    if ((args[0] || "").toLowerCase() === "nb") return `📚 ${toutes.length} blagues en stock.`;
    return "😂 " + suivante();
  },
};
