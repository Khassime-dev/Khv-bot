export default {
  name: "dice",
  category: "Fun",
  desc: "Lancer un dé (ex : .dice 20)",
  run: async ({ args }) => {
    const faces = Math.min(Math.max(parseInt(args[0]) || 6, 2), 1000);
    return `🎲 Dé à ${faces} faces : *${1 + Math.floor(Math.random() * faces)}*`;
  },
};
