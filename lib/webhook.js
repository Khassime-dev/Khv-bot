const TYPES = {
  conversation: "texte",
  extendedTextMessage: "texte",
  imageMessage: "image",
  videoMessage: "video",
  audioMessage: "audio",
  documentMessage: "document",
  documentWithCaptionMessage: "document",
  stickerMessage: "sticker",
  locationMessage: "localisation",
  liveLocationMessage: "localisation",
  contactMessage: "contact",
  contactsArrayMessage: "contact",
  pollCreationMessage: "sondage",
  pollCreationMessageV2: "sondage",
  pollCreationMessageV3: "sondage",
};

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

function getText(msg) {
  return (
    msg.conversation ||
    msg.extendedTextMessage?.text ||
    msg.imageMessage?.caption ||
    msg.videoMessage?.caption ||
    msg.documentMessage?.caption ||
    ""
  );
}

function getType(msg) {
  const cle = Object.keys(msg || {}).find((k) => k === "conversation" || k.endsWith("Message"));
  if (!cle) return "inconnu";
  return TYPES[cle] || cle.replace(/Message$/, "");
}

export function construirePayload(m) {
  const msg = unwrap(m.message || {});
  const jid = m.key?.remoteJid || "";
  const expediteur = (m.key?.participant || jid).split("@")[0].split(":")[0];
  const timestamp = Number(m.messageTimestamp || 0);

  return {
    id: m.key?.id || null,
    expediteur,
    groupe: jid.endsWith("@g.us") ? jid : null,
    type: getType(msg),
    texte: getText(msg).trim(),
    date: (timestamp ? new Date(timestamp * 1000) : new Date()).toISOString(),
  };
}

async function poster(url, payload) {
  const controleur = new AbortController();
  const timer = setTimeout(() => controleur.abort(), 5000);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controleur.signal,
    });
    if (res.status !== 200) {
      console.error(`[webhook] Réponse HTTP ${res.status}`);
      return null;
    }

    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    if (!contentType.includes("application/json")) return null;

    let data;
    try {
      data = await res.json();
    } catch {
      return null;
    }

    const reponse = typeof data?.reponse === "string" ? data.reponse.trim() : "";
    return reponse || null;
  } catch (e) {
    console.error("[webhook] Échec de l'envoi :", e?.message || e);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function envoyerWebhook(m) {
  try {
    const url = (process.env.WEBHOOK_URL || "").trim();
    if (!url) return null;
    if (!m?.message || !m?.key?.remoteJid) return null;
    if (m.key.fromMe) return null;
    if (m.key.remoteJid === "status@broadcast") return null;

    return await poster(url, construirePayload(m));
  } catch (e) {
    console.error("[webhook] Erreur :", e?.message || e);
    return null;
  }
}
