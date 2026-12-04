import { downloadMediaMessage } from "@whiskeysockets/baileys";
import pino from "pino";

function unwrap(message) {
  let msg = message;
  for (let i = 0; i < 5; i++) {
    const inner =
      msg.ephemeralMessage?.message ||
      msg.viewOnceMessage?.message ||
      msg.viewOnceMessageV2?.message ||
      msg.documentWithCaptionMessage?.message ||
      msg.deviceSentMessage?.message;
    if (!inner) break;
    msg = inner;
  }
  return msg;
}

// Cherche un média dans le message ou dans le message cité
export function findMedia(m, types) {
  const direct = unwrap(m.message || {});
  for (const t of types) if (direct[t]) return { type: t, msg: m };

  const ctx = Object.values(direct).find((v) => v && typeof v === "object" && v.contextInfo)?.contextInfo;
  if (ctx?.quotedMessage) {
    const q = unwrap(ctx.quotedMessage);
    for (const t of types) {
      if (q[t]) {
        return {
          type: t,
          msg: {
            key: { remoteJid: m.key.remoteJid, id: ctx.stanzaId, participant: ctx.participant },
            message: ctx.quotedMessage,
          },
        };
      }
    }
  }
  return null;
}

export function download(sock, found) {
  return downloadMediaMessage(
    found.msg,
    "buffer",
    {},
    { logger: pino({ level: "silent" }), reuploadRequest: sock.updateMediaMessage }
  );
}
