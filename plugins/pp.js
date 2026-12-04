import { getTargets } from "../lib/group.js";

export default {
  name: "pp",
  category: "Média",
  desc: "Photo de profil avec le nom (mention, réponse, ou la tienne)",
  run: async ({ sock, m, jid, reply }) => {
    const mentionnes = getTargets(m);
    const moi = sock.user.id.split(":")[0] + "@s.whatsapp.net";
    const cible = mentionnes[0] || (m.key.fromMe ? moi : m.key.participant || jid);

    // Sans mention : on affiche ton nom WhatsApp. Avec mention : @numéro cliquable.
    const nom = !mentionnes[0] && m.pushName ? m.pushName : null;
    const caption = nom ? `@${nom}` : `@${cible.split("@")[0]}`;

    try {
      const url = await sock.profilePictureUrl(cible, "image");
      await reply(
        jid,
        { image: { url }, caption, mentions: nom ? [] : [cible] },
        m
      );
    } catch {
      return "❌ Photo introuvable (aucune photo ou profil privé).";
    }
  },
};
