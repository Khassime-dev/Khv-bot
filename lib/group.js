const clean = (id) => (id || "").split(":")[0].split("@")[0];

export async function groupCtx(sock, jid, sender) {
  if (!jid.endsWith("@g.us")) return { isGroup: false };
  const meta = await sock.groupMetadata(jid);
  const admins = new Set();
  for (const p of meta.participants) {
    if (!p.admin) continue;
    [p.id, p.lid, p.phoneNumber].forEach((x) => x && admins.add(clean(x)));
  }
  const botIds = [sock.user?.id, sock.user?.lid].filter(Boolean).map(clean);
  return {
    isGroup: true,
    meta,
    isSenderAdmin: admins.has(sender),
    isBotAdmin: botIds.some((b) => admins.has(b)),
  };
}

function findContext(m) {
  let msg = m.message || {};
  for (let i = 0; i < 5; i++) {
    const inner = msg.ephemeralMessage?.message || msg.viewOnceMessage?.message || msg.deviceSentMessage?.message;
    if (!inner) break;
    msg = inner;
  }
  const t = Object.values(msg).find((v) => v && typeof v === "object" && v.contextInfo);
  return t?.contextInfo;
}

export function getTargets(m) {
  const ctx = findContext(m);
  const list = [...(ctx?.mentionedJid || [])];
  if (ctx?.quotedMessage && ctx.participant) list.push(ctx.participant);
  return [...new Set(list)];
}

export function participantAction(action, label) {
  return async ({ sock, m, jid, sender, isAdmin }) => {
    const g = await groupCtx(sock, jid, sender);
    if (!g.isGroup) return "Commande réservée aux groupes.";
    if (!(isAdmin || g.isSenderAdmin)) return "Réservé aux admins du groupe.";
    if (!g.isBotAdmin) return "Je dois être admin du groupe pour faire ça.";
    const targets = getTargets(m);
    if (!targets.length) return "Mentionne un membre ou réponds à son message.";
    await sock.groupParticipantsUpdate(jid, targets, action);
    return `✅ ${targets.length} membre(s) ${label}.`;
  };
}

export function groupSettingAction(setting, okMsg) {
  return async ({ sock, jid, sender, isAdmin }) => {
    const g = await groupCtx(sock, jid, sender);
    if (!g.isGroup) return "Commande réservée aux groupes.";
    if (!(isAdmin || g.isSenderAdmin)) return "Réservé aux admins du groupe.";
    if (!g.isBotAdmin) return "Je dois être admin du groupe pour faire ça.";
    await sock.groupSettingUpdate(jid, setting);
    return okMsg;
  };
}
