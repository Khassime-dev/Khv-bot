import { telechargerLien, envoyerResultat, validerUrl } from "../lib/telechargeur.js";

const USAGE = "Usage : .snap <lien>\n(spotlight et vidéos publiques)";

export default {
  name: "snap",
  category: "Média",
  aliases: ["snapchat"],
  desc: "Télécharger une vidéo Snapchat publique (.snap <lien>)",
  run: async ({ args, reply, jid, m }) => {
    try {
      const lien = args[0];
      if (!lien) return USAGE;

      validerUrl(lien, "snapchat");
      await reply(jid, { text: "⏳ Téléchargement Snapchat en cours…" }, m);

      const r = await telechargerLien("snapchat", lien);
      await envoyerResultat(reply, jid, m, r);
    } catch (e) {
      console.error("[snap]", e.message);
      return `❌ ${e.message}`;
    }
  },
};
