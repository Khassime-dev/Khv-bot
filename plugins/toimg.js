import sharp from "sharp";
import { findMedia, download } from "../lib/media.js";

export default {
  name: "toimg",
  category: "Média",
  desc: "Sticker en image (réponds à un sticker)",
  run: async ({ sock, m, jid, reply }) => {
    const found = findMedia(m, ["stickerMessage"]);
    if (!found) return "Réponds à un sticker avec .toimg";
    const buffer = await download(sock, found);
    const png = await sharp(buffer).png().toBuffer();
    await reply(jid, { image: png, caption: "✅ Converti en image" }, m);
  },
};
