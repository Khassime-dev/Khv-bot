import { telechargerLien, envoyerResultat, validerUrl } from "../lib/telechargeur.js";

const USAGE = "Usage : .insta <lien>\n(reels, posts et vidéos publics)";

export default {
  name: "insta",
  category: "Média",
  aliases: ["instagram", "ig"],
  desc: "Télécharger un reel/post Instagram public (.insta <lien>)",
  run: async ({ args, reply, jid, m }) => {
    try {
      const lien = args[0];
      if (!lien) return USAGE;

      validerUrl(lien, "instagram");
      await reply(jid, { text: "⏳ Téléchargement Instagram en cours…" }, m);

      const r = await telechargerLien("instagram", lien);
      await envoyerResultat(reply, jid, m, r);
    } catch (e) {
      console.error("[insta]", e.message);
      return `❌ ${e.message}`;
    }
  },
};
