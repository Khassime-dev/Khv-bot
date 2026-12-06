export default {
  name: "ship",
  category: "Fun",
  desc: "Compatibilité entre deux membres (.ship @a @b)",
  run: async ({ sock, m, jid, reply }) => {
    if (!jid.endsWith("@g.us")) return "Commande réservée aux groupes.";

    const ctx = m.message?.extendedTextMessage?.contextInfo;
    let [a, b] = ctx?.mentionedJid || [];
    if (!a || !b) {
      const meta = await sock.groupMetadata(jid);
      const libres = meta.participants
        .map((p) => p.id)
        .filter((id) => id !== a && id !== b)
        .sort(() => Math.random() - 0.5);
      a = a || libres.shift();
      b = b || libres.shift();
    }
    if (!a || !b) return "Il faut au moins deux membres.";

    let h = 0;
    for (const c of [a, b].sort().join("")) h = (h * 31 + c.charCodeAt(0)) % 101;
    const barre = "█".repeat(Math.round(h / 10)) + "░".repeat(10 - Math.round(h / 10));

    const nom = (x) => "@" + x.split("@")[0];
    await reply(
      jid,
      { text: `💘 ${nom(a)} + ${nom(b)}\n${barre} ${h}%`, mentions: [a, b] },
      m
    );
  },
};
