// Synthèse vocale : texte → MP3 (StreamElements, voix Brian, sans clé).
export default {
  name: "tts",
  category: "Outils",
  aliases: ["voix", "say"],
  desc: "Lire un texte à voix haute (.tts bonjour tout le monde)",
  run: async ({ sock, jid, args, m }) => {
    const texte = args.join(" ").trim();
    if (!texte) return "Usage : .tts <texte> (200 caractères max)";
    if (texte.length > 200) return "Texte trop long : 200 caractères maximum.";

    try {
      const url =
        "https://api.streamelements.com/kappa/v2/speech?voice=Brian&text=" +
        encodeURIComponent(texte);
      const r = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!r.ok) return "Synthèse vocale indisponible (réseau).";

      const buf = Buffer.from(await r.arrayBuffer());
      if (!buf.length) return "Synthèse vocale indisponible (réseau).";

      await sock.sendMessage(
        jid,
        { audio: buf, mimetype: "audio/mp4", ptt: false },
        m ? { quoted: m } : undefined
      );
    } catch (e) {
      console.error("[tts]", e.message);
      return "Synthèse vocale indisponible (réseau).";
    }
  },
};
