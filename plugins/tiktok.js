import { telechargerLien, envoyerResultat, validerUrl } from "../lib/telechargeur.js";

const USAGE = "Usage : .tiktok <lien> (vidéo sans filigrane)\nOu : .tiktok audio <lien> (son en mp3)";

export default {
  name: "tiktok",
  category: "Média",
  aliases: ["tt"],
  desc: "Télécharger une vidéo TikTok (.tiktok <lien> ou .tiktok audio <lien>)",
  run: async ({ args, reply, jid, m }) => {
    try {
      if (!args.length) return USAGE;

      const audio = (args[0] || "").toLowerCase() === "audio";
      const lien = args[audio ? 1 : 0];
      if (!lien) return USAGE;

      validerUrl(lien, "tiktok");
      await reply(jid, { text: "⏳ Téléchargement TikTok en cours…" }, m);

      const r = await telechargerLien("tiktok", lien, { audio });
      await envoyerResultat(reply, jid, m, r);
    } catch (e) {
      console.error("[tiktok]", e.message);
      return `❌ ${e.message}`;
    }
  },
};
