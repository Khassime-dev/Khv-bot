export default {
  name: "coin",
  category: "Fun",
  desc: "Pile ou face",
  run: async () => (Math.random() < 0.5 ? "🪙 *Pile*" : "🪙 *Face*"),
};
