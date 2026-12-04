import { Sticker, StickerTypes } from "wa-sticker-formatter";
import { findMedia, download } from "../lib/media.js";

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

    const buffer = await download(sock, found);
    const sticker = new Sticker(buffer, {
      pack: args.join(" ") || "Khv-bot",
      author: "Khv",
      type: StickerTypes.FULL,
      quality: 50,
    });
    await reply(jid, await sticker.toMessage(), m);
  },
};
