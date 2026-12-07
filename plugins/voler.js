// « Vol » de média : réponds à n'importe quel média, le bot renvoie une copie.
import { findMedia, download } from "../lib/media.js";

const TYPES = [
  "imageMessage",
  "videoMessage",
  "audioMessage",
  "stickerMessage",
  "documentMessage",
];

export default {
  name: "voler",
  category: "Média",
  desc: "Renvoie le média auquel tu réponds (copie, légende conservée)",
  run: async ({ sock, jid, m }) => {
    const found = findMedia(m, TYPES);
    if (!found) return "Réponds à une image, une vidéo, un audio, un sticker ou un document avec .voler";

    try {
      const buffer = await download(sock, found);
      const meta = found.msg.message?.[found.type] || {};
      const legende = typeof meta.caption === "string" && meta.caption ? meta.caption : undefined;

      let contenu;
      switch (found.type) {
        case "imageMessage":
          contenu = { image: buffer };
          if (legende) contenu.caption = legende;
          break;
        case "videoMessage":
          contenu = { video: buffer, mimetype: meta.mimetype || "video/mp4" };
          if (legende) contenu.caption = legende;
          break;
        case "audioMessage":
          contenu = { audio: buffer, mimetype: meta.mimetype || "audio/mp4" };
          break;
        case "stickerMessage":
          contenu = { sticker: buffer };
          break;
        default:
          contenu = {
            document: buffer,
            mimetype: meta.mimetype || "application/octet-stream",
            fileName: meta.fileName || "media",
          };
          if (legende) contenu.caption = legende;
          break;
      }

      await sock.sendMessage(jid, contenu, { quoted: m });
    } catch (e) {
      console.error("[voler]", e.message);
      return "❌ Impossible de renvoyer ce média.";
    }
  },
};
