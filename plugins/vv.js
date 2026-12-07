import { recuperer, deballer } from "../lib/vv.js";

// Construit le contenu WhatsApp à renvoyer selon le type capturé.
function contenuDepuis(meta, buffer) {
  if (meta.type === "audio") {
    return {
      audio: buffer,
      mimetype: meta.mimetype || "audio/ogg; codecs=opus",
      ptt: !!meta.ptt,
    };
  }
  if (meta.type === "video") return { video: buffer, caption: meta.caption || "" };
  return { image: buffer, caption: meta.caption || "" };
}

export default {
  name: "vv",
  category: "Outils",
  desc: "Renvoyer un média à vue unique déjà capturé (.vv, .vv moi)",
  admin: true,
  run: async ({ sock, m, jid, args, reply }) => {
    // contextInfo du message cité (.vv doit être une réponse).
    const enveloppe = deballer(m.message).contenu;
    const ctx =
      enveloppe?.extendedTextMessage?.contextInfo ||
      enveloppe?.imageMessage?.contextInfo ||
      enveloppe?.videoMessage?.contextInfo;
    const id = ctx?.stanzaId;

    if (!id) {
      return "Réponds à un message à vue unique (photo, vidéo ou vocal) avec .vv";
    }

    // Copie sauvée sur disque à la réception du média.
    const entree = recuperer(id);
    if (!entree) return "Ce média n'a pas été capturé à sa réception.";

    const prive = (args[0] || "").toLowerCase() === "moi";
    const dest = prive ? `${String(sock.user.id).split(":")[0]}@s.whatsapp.net` : jid;

    try {
      await reply(dest, contenuDepuis(entree.info, entree.buffer), prive ? undefined : m);
    } catch (e) {
      console.error("[vv]", e?.message || e);
      return "Impossible de renvoyer ce média (copie illisible ou trop ancienne).";
    }
  },
};
