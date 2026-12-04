import { t } from "../lib/i18n.js";

export default {
  name: "ping",
  category: "Général",
  desc: "Tester la vitesse du bot",
  run: async ({ sock, jid, m }) => {
    const debut = Date.now();
    const sent = await sock.sendMessage(jid, { text: "🏓 ..." }, { quoted: m });
    const ms = Date.now() - debut;
    await sock.sendMessage(jid, { text: t(jid, "pong", { ms }), edit: sent.key });
  },
};
