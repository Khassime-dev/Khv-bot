import { downloadContentFromMessage } from "@whiskeysockets/baileys";

const TYPES = { imageMessage: "image", videoMessage: "video", audioMessage: "audio" };

function deballer(msg) {
  let x = msg;
  for (let i = 0; i < 5; i++) {
    const inner =
      x?.ephemeralMessage?.message ||
      x?.viewOnceMessage?.message ||
      x?.viewOnceMessageV2?.message ||
      x?.viewOnceMessageV2Extension?.message ||
      x?.documentWithCaptionMessage?.message;
    if (!inner) break;
    x = inner;
  }
  return x;
}

export default {
  name: "vv",
  category: "Outils",
  desc: "Ouvrir une vue unique (réponds avec .vv ou .vv me)",
  admin: true,
  run: async ({ sock, m, jid, args, reply }) => {
    const ctx = deballer(m.message)?.extendedTextMessage?.contextInfo;
    const cite = deballer(ctx?.quotedMessage);
    const cle = Object.keys(TYPES).find((k) => cite?.[k]);
    if (!cle) return "Réponds à un message à vue unique (photo, vidéo ou vocal) avec .vv";

    const media = cite[cle];
    try {
      const flux = await downloadContentFromMessage(media, TYPES[cle]);
      const morceaux = [];
      for await (const c of flux) morceaux.push(c);
      const buffer = Buffer.concat(morceaux);

      const contenu =
        cle === "imageMessage"
          ? { image: buffer, caption: media.caption || "" }
          : cle === "videoMessage"
          ? { video: buffer, caption: media.caption || "" }
          : { audio: buffer, mimetype: media.mimetype || "audio/ogg; codecs=opus", ptt: !!media.ptt };

      const prive = (args[0] || "").toLowerCase() === "moi";
      const dest = prive ? sock.user.id.split(":")[0].split("@")[0] + "@s.whatsapp.net" : jid;
      await reply(dest, contenu, prive ? undefined : m);
    } catch (e) {
      console.error("[vv]", e.message);
      return "Impossible de récupérer ce média (expiré ou supprimé).";
    }
  },
};
