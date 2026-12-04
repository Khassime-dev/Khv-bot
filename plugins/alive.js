function duree(sec) {
  const j = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const mn = Math.floor((sec % 3600) / 60);
  return `${j}j ${h}h ${mn}min`;
}

export default {
  name: "alive",
  category: "Général",
  desc: "Statut du bot (uptime, mémoire)",
  run: async ({ plugins }) =>
    "*✅ Bot en ligne*\n" +
    `⏱ Uptime : ${duree(process.uptime())}\n` +
    `💾 RAM : ${(process.memoryUsage().rss / 1048576).toFixed(0)} Mo\n` +
    `🧩 Commandes : ${plugins.size}\n` +
    `🟢 Node : ${process.version}`,
};
