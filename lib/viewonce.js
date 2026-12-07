// Vue unique capturée automatiquement à la réception, avant que WhatsApp ne
// supprime le média. Appelée par le handler messages.upsert : sans await, sans
// filtre, sans ignorer fromMe, jamais de throw.
import { downloadMediaMessage } from "@whiskeysockets/baileys";
import pino from "pino";
import { lireReglage } from "./reglages.js";

const TYPES = { imageMessage: "image", videoMessage: "video", audioMessage: "audio" };
const TTL_MS = 60 * 60 * 1000; // cache mémoire : 1 h (pour .vv)
const MAX_CACHE = 100;
const MAX_VUS = 500;

const logger = pino({ level: "silent" });
const cache = new Map(); // id du message -> entrée (métadonnées + buffer)
const vus = new Set(); // ids déjà traités (dédoublonnage)

const chiffres = (v) => String(v ?? "").replace(/\D/g, "");

// Déballage : viewOnceMessageV2, viewOnceMessageV2Extension, viewOnceMessage,
// en remontant aussi ephemeralMessage / documentWithCaptionMessage /
// deviceSentMessage (les vues uniques sont parfois enveloppées dedans).
export function unwrapViewOnce(message) {
  let msg = message;
  let vueUnique = false;
  for (let i = 0; i < 6; i++) {
    const vu =
      msg?.viewOnceMessageV2?.message ||
      msg?.viewOnceMessageV2Extension?.message ||
      msg?.viewOnceMessage?.message;
    if (vu) {
      vueUnique = true;
      msg = vu;
      continue;
    }
    const autre =
      msg?.ephemeralMessage?.message ||
      msg?.documentWithCaptionMessage?.message ||
      msg?.deviceSentMessage?.message;
    if (!autre) break;
    msg = autre;
  }
  return { contenu: msg, vueUnique };
}

// Jid du propriétaire (OWNER_NUMBER, sinon la première entrée de SUDO).
function jidProprietaire() {
  const candidats = [process.env.OWNER_NUMBER, ...String(process.env.SUDO || "").split(",")];
  for (const c of candidats) {
    const n = chiffres(c);
    if (n.length >= 8) return `${n}@s.whatsapp.net`;
  }
  return null;
}

// Entrée du cache si elle existe et n'a pas expiré (utilisée par .vv).
export function lireCache(id) {
  if (!id) return null;
  const entree = cache.get(id);
  if (!entree) return null;
  if (Date.now() - entree.date > TTL_MS) {
    cache.delete(id);
    return null;
  }
  return entree;
}

function mettreEnCache(id, entree) {
  const maintenant = Date.now();
  for (const [cle, v] of cache) {
    if (maintenant - v.date > TTL_MS) cache.delete(cle);
  }
  cache.set(id, entree);
  while (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value);
}

async function envoyerProprietaire(sock, meta, buffer) {
  const dest = jidProprietaire();
  if (!dest) {
    console.warn("[viewonce] OWNER_NUMBER absent : capture vue unique non envoyée.");
    return;
  }
  const nomChat = meta.jid.endsWith("@g.us")
    ? `Groupe ${meta.jid.split("@")[0]}`
    : `Privé ${meta.jid.split("@")[0]}`;
  const lignes = [
    "👁️ *Vue unique capturée*",
    `📞 Expéditeur : @${meta.expediteur || "?"}`,
    `💬 Chat : ${nomChat}`,
    `🕐 Heure : ${meta.heure}`,
    meta.legende ? `📝 Légende : ${meta.legende}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const mentions = meta.expediteur ? [`${meta.expediteur}@s.whatsapp.net`] : [];

  if (meta.type === "audio") {
    // Un message audio ne supporte pas de légende : audio puis infos.
    await sock.sendMessage(dest, {
      audio: buffer,
      mimetype: meta.mimetype || "audio/ogg; codecs=opus",
      ptt: meta.ptt,
    });
    await sock.sendMessage(dest, { text: lignes, mentions });
    return;
  }
  const contenu =
    meta.type === "video"
      ? { video: buffer, caption: lignes }
      : { image: buffer, caption: lignes };
  await sock.sendMessage(dest, { ...contenu, mentions });
}

async function traiter(sock, m) {
  // .autovv off : aucune capture (le téléchargement serait inutile).
  if (!lireReglage("autovv", true)) return;

  const id = m?.key?.id;
  if (!id || vus.has(id)) return;

  const { contenu, vueUnique } = unwrapViewOnce(m?.message);
  if (!vueUnique || !contenu) return;

  const cle = Object.keys(TYPES).find((k) => contenu[k]);
  if (!cle) return;

  // Dédoublon avant tout téléchargement : un id n'est traité qu'une fois.
  vus.add(id);
  if (vus.size > MAX_VUS) vus.delete(vus.values().next().value);

  const media = contenu[cle];
  const type = TYPES[cle];
  const expediteurJid = m.key.fromMe ? sock.user?.id : m.key.participant || m.key.remoteJid;
  const expediteur = chiffres(String(expediteurJid || "").split("@")[0].split(":")[0]);
  const meta = {
    type,
    mimetype: media.mimetype || (type === "audio" ? "audio/ogg; codecs=opus" : ""),
    ptt: type === "audio" && !!media.ptt,
    expediteur,
    jid: m.key.remoteJid || "",
    heure: new Date().toLocaleTimeString("fr-FR"),
    legende: String(media.caption || media.text || "").trim(),
  };

  let buffer;
  try {
    buffer = await downloadMediaMessage(m, "buffer", {}, {
      logger,
      reuploadRequest: sock.updateMediaMessage,
    });
  } catch (e) {
    // WhatsApp a déjà supprimé le média : on prévient l'owner, sans crash.
    const raison = e?.message || String(e);
    console.error("[viewonce] Téléchargement impossible :", raison);
    const dest = jidProprietaire();
    if (dest) {
      try {
        await sock.sendMessage(dest, {
          text:
            `⚠️ *Vue unique non récupérée*\n` +
            `📞 Expéditeur : @${meta.expediteur || "?"}\n` +
            `💬 Chat : ${meta.jid}\n` +
            `🕐 Heure : ${meta.heure}\n` +
            `Raison : ${raison}`,
          mentions: meta.expediteur ? [`${meta.expediteur}@s.whatsapp.net`] : [],
        });
      } catch {}
    }
    return;
  }

  if (!buffer?.length) {
    console.error("[viewonce] Téléchargement vide.");
    return;
  }

  mettreEnCache(id, { ...meta, buffer, date: Date.now() });
  try {
    await envoyerProprietaire(sock, meta, buffer);
  } catch (e) {
    console.error("[viewonce] Envoi impossible :", e?.message || e);
  }
}

// Point d'entrée appelé par le handler : démarre le traitement sans l'attendre.
export function cacheViewOnce(sock, m) {
  try {
    traiter(sock, m).catch((e) => console.error("[viewonce]", e?.message || e));
  } catch (e) {
    console.error("[viewonce]", e?.message || e);
  }
}
