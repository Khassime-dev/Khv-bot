import {
  telechargerLien,
  envoyerResultat,
  validerUrl,
  detecterPlateforme,
} from "../lib/telechargeur.js";

const USAGE = "Usage : .dl <lien>\nDétecte automatiquement TikTok, Instagram ou Snapchat.";

export default {
  name: "dl",
  category: "Média",
  aliases: ["download", "telecharger"],
  desc: "Télécharger une vidéo TikTok/Instagram/Snapchat (.dl <lien>)",
  run: async ({ args, reply, jid, m }) => {
    try {
      const lien = args[0];
      if (!lien) return USAGE;

      const plateforme = detecterPlateforme(lien);
      if (!plateforme) return `❌ Lien non reconnu.\n${USAGE}`;

      validerUrl(lien, plateforme);
      await reply(jid, { text: `⏳ Téléchargement ${plateforme} en cours…` }, m);

      const r = await telechargerLien(plateforme, lien);
      await envoyerResultat(reply, jid, m, r);
    } catch (e) {
      console.error("[dl]", e.message);
      return `❌ ${e.message}`;
    }
  },
};
