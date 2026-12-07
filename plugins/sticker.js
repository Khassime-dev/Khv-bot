import fs from "fs";
import { Sticker, StickerTypes, setFfmpegPath } from "wa-sticker-formatter";
import { findMedia, download } from "../lib/media.js";

// ffmpeg embarqué (binaire npm, sans compilation) pour les stickers vidéo.
let ffmpegDispo = false;
try {
  const inst = await import("@ffmpeg-installer/ffmpeg");
  const bin = inst.default?.path || inst.path;
  if (bin && fs.existsSync(bin)) {
    setFfmpegPath(bin);
    ffmpegDispo = true;
  }
} catch {
  ffmpegDispo = false;
}

const INDISPONIBLE = "❌ Fonction indisponible sur ce serveur.";

export default {
  name: "sticker",
  category: "Média",
  desc: "Image, vidéo ou GIF en sticker (légende .sticker ou réponse)",
  run: async ({ sock, m, jid, args, reply }) => {
    const found = findMedia(m, ["imageMessage", "videoMessage"]);
    if (!found) {
      return "Envoie une image ou une vidéo avec la légende .sticker, ou réponds à l'une d'elles.";
    }

    const secondes = found.msg.message?.[found.type]?.seconds || 0;
    if (found.type === "videoMessage" && secondes > 10) {
      return "❌ Vidéo trop longue (10 secondes maximum).";
    }
    if (found.type === "videoMessage" && !ffmpegDispo) return INDISPONIBLE;

    try {
      const buffer = await download(sock, found);
      const sticker = new Sticker(buffer, {
        pack: args.join(" ") || "Khv-bot",
        author: "Khv",
        type: StickerTypes.FULL,
        quality: 50,
      });
      await reply(jid, await sticker.toMessage(), m);
    } catch (e) {
      // Conversion impossible : on répond au lieu de planter.
      console.error("[sticker]", e.message);
      return found.type === "videoMessage" ? INDISPONIBLE : "❌ Échec de la création du sticker, réessaie.";
    }
  },
};
