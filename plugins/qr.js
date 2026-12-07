// Génération de QR code en image (api.qrserver.com, sans clé).
export default {
  name: "qr",
  category: "Outils",
  desc: "Créer un QR code à partir d'un texte (.qr https://site.fr)",
  run: async ({ sock, jid, args, m }) => {
    const texte = args.join(" ").trim();
    if (!texte) return "Usage : .qr <texte>";

    try {
      const url =
        "https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=" +
        encodeURIComponent(texte);
      const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
      if (!r.ok) return "❌ Génération du QR indisponible (réseau).";

      const buf = Buffer.from(await r.arrayBuffer());
      if (!buf.length) return "❌ Génération du QR indisponible (réseau).";

      await sock.sendMessage(
        jid,
        { image: buf, caption: "📱 QR code" },
        m ? { quoted: m } : undefined
      );
    } catch (e) {
      console.error("[qr]", e.message);
      return "❌ Génération du QR indisponible (réseau).";
    }
  },
};
