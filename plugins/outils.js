// PARTIE 3 : OUTILS
// Commande : .botinfo

import os from 'os';

const formatUptime = (s) => {
  const j = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${j}j ${h}h ${m}min`;
};

export default {
  name: 'botinfo',
  category: "Outils",
  pattern: 'botinfo',
  desc: 'Infos techniques du bot',
  run: async ({ sock, m, jid }) => {
    try {
      const ram = (process.memoryUsage().rss / 1024 / 1024).toFixed(0);
      const texte =
        `🤖 *Khv-bot*\n\n` +
        `⏱️ Actif depuis : ${formatUptime(process.uptime())}\n` +
        `💾 RAM : ${ram} Mo\n` +
        `🟢 Node : ${process.version}\n` +
        `🖥️ Système : ${os.platform()}`;
      await sock.sendMessage(jid, { text: texte }, { quoted: m });
    } catch (e) {
      await sock.sendMessage(jid, { text: `❌ Erreur botinfo : ${e.message}` }, { quoted: m });
    }
  },
};
