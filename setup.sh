mkdir -p lib plugins

cat > lib/group.js << 'EOF'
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
EOF

cat > plugins/menu.js << 'EOF'
const ORDER = ["Général", "Outils", "Groupe", "Fun"];

export default {
  name: "menu",
  category: "Général",
  desc: "Afficher ce menu (ex : .menu groupe)",
  run: async ({ plugins, args, PREFIX }) => {
    const filtre = (args[0] || "").toLowerCase();
    const cats = new Map();
    for (const p of plugins.values()) {
      if (p.hidden) continue;
      const c = p.category || "Autres";
      if (filtre && c.toLowerCase() !== filtre) continue;
      if (!cats.has(c)) cats.set(c, []);
      cats.get(c).push(p);
    }
    if (!cats.size) return `Catégorie introuvable. Essaie : ${ORDER.join(", ")}`;
    const rang = (c) => (ORDER.indexOf(c) + 1 || 99);
    const noms = [...cats.keys()].sort((a, b) => rang(a) - rang(b));

    let out = `*📋 MENU KHV-BOT*\nPréfixe : ${PREFIX}\nCommandes : ${plugins.size}\n`;
    for (const c of noms) {
      out += `\n*「 ${c.toUpperCase()} 」*\n`;
      for (const p of cats.get(c).sort((a, b) => a.name.localeCompare(b.name))) {
        out += `• ${PREFIX}${p.name}${p.desc ? " — " + p.desc : ""}\n`;
      }
    }
    return out.trim();
  },
};
EOF

cat > plugins/ping.js << 'EOF'
export default {
  name: "ping",
  category: "Général",
  desc: "Tester la vitesse du bot",
  run: async ({ sock, jid, m, reply }) => {
    const t = Date.now();
    const s = await reply(jid, { text: "🏓 ..." }, m);
    await sock.sendMessage(jid, { text: `🏓 Pong : ${Date.now() - t} ms`, edit: s.key });
  },
};
EOF

cat > plugins/alive.js << 'EOF'
function duree(sec) {
  const j = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const mn = Math.floor((sec % 3600) / 60);
  return `${j}j ${h}h ${mn}min`;
}

export default {
  name: "alive",
  category: "Général",
  desc: "Statut du bot (uptime, mémoire)",
  run: async ({ plugins }) =>
    "*✅ Bot en ligne*\n" +
    `⏱ Uptime : ${duree(process.uptime())}\n` +
    `💾 RAM : ${(process.memoryUsage().rss / 1048576).toFixed(0)} Mo\n` +
    `🧩 Commandes : ${plugins.size}\n` +
    `🟢 Node : ${process.version}`,
};
EOF

cat > plugins/id.js << 'EOF'
export default {
  name: "id",
  category: "Outils",
  desc: "Afficher les identifiants du chat et de l'expéditeur",
  run: async ({ jid, sender }) => `💬 Chat : ${jid}\n👤 Toi : ${sender}`,
};
EOF

cat > plugins/calc.js << 'EOF'
export default {
  name: "calc",
  category: "Outils",
  desc: "Calculatrice (ex : .calc 12*(3+4))",
  run: async ({ args }) => {
    const expr = args.join(" ").replace(/,/g, ".").replace(/x/gi, "*").replace(/÷/g, "/");
    if (!expr) return "Usage : .calc 12*(3+4)";
    if (!/^[0-9+\-*/().%\s^]+$/.test(expr)) return "Expression invalide.";
    try {
      const val = Function(`"use strict"; return (${expr.replace(/\^/g, "**")})`)();
      if (!Number.isFinite(val)) return "Résultat invalide.";
      return `${expr} = *${val}*`;
    } catch {
      return "Expression invalide.";
    }
  },
};
EOF

cat > plugins/dice.js << 'EOF'
export default {
  name: "dice",
  category: "Fun",
  desc: "Lancer un dé (ex : .dice 20)",
  run: async ({ args }) => {
    const faces = Math.min(Math.max(parseInt(args[0]) || 6, 2), 1000);
    return `🎲 Dé à ${faces} faces : *${1 + Math.floor(Math.random() * faces)}*`;
  },
};
EOF

cat > plugins/coin.js << 'EOF'
export default {
  name: "coin",
  category: "Fun",
  desc: "Pile ou face",
  run: async () => (Math.random() < 0.5 ? "🪙 *Pile*" : "🪙 *Face*"),
};
EOF

cat > plugins/ball.js << 'EOF'
const REP = ["Oui, sans doute.", "Non.", "Peut-être.", "Très probable.", "Aucune chance.", "Redemande plus tard.", "C'est certain.", "J'en doute."];

export default {
  name: "ball",
  category: "Fun",
  desc: "Poser une question à la boule magique",
  run: async ({ args }) =>
    args.length ? `🎱 ${REP[Math.floor(Math.random() * REP.length)]}` : "Pose une question : .ball Vais-je réussir ?",
};
EOF

cat > plugins/tagall.js << 'EOF'
import { groupCtx } from "../lib/group.js";

export default {
  name: "tagall",
  category: "Groupe",
  desc: "Mentionner tous les membres",
  run: async ({ sock, m, jid, args, sender, isAdmin }) => {
    const g = await groupCtx(sock, jid, sender);
    if (!g.isGroup) return "Commande réservée aux groupes.";
    if (!(isAdmin || g.isSenderAdmin)) return "Réservé aux admins du groupe.";
    const ids = g.meta.participants.map((p) => p.id);
    const titre = args.join(" ") || "Annonce";
    await sock.sendMessage(
      jid,
      { text: `📢 *${titre}*\n\n` + ids.map((i) => `@${i.split("@")[0]}`).join("\n"), mentions: ids },
      { quoted: m }
    );
  },
};
EOF

cat > plugins/hidetag.js << 'EOF'
import { groupCtx } from "../lib/group.js";

export default {
  name: "hidetag",
  category: "Groupe",
  desc: "Message qui mentionne tout le monde discrètement",
  run: async ({ sock, jid, args, sender, isAdmin }) => {
    const g = await groupCtx(sock, jid, sender);
    if (!g.isGroup) return "Commande réservée aux groupes.";
    if (!(isAdmin || g.isSenderAdmin)) return "Réservé aux admins du groupe.";
    if (!args.length) return "Usage : .hidetag ton message";
    await sock.sendMessage(jid, { text: args.join(" "), mentions: g.meta.participants.map((p) => p.id) });
  },
};
EOF

cat > plugins/kick.js << 'EOF'
import { participantAction } from "../lib/group.js";

export default {
  name: "kick",
  category: "Groupe",
  desc: "Retirer un membre (mention ou réponse)",
  run: participantAction("remove", "retiré(s)"),
};
EOF

cat > plugins/promote.js << 'EOF'
import { participantAction } from "../lib/group.js";

export default {
  name: "promote",
  category: "Groupe",
  desc: "Nommer admin (mention ou réponse)",
  run: participantAction("promote", "promu(s) admin"),
};
EOF

cat > plugins/demote.js << 'EOF'
import { participantAction } from "../lib/group.js";

export default {
  name: "demote",
  category: "Groupe",
  desc: "Retirer le rôle admin (mention ou réponse)",
  run: participantAction("demote", "rétrogradé(s)"),
};
EOF

cat > plugins/mute.js << 'EOF'
import { groupSettingAction } from "../lib/group.js";

export default {
  name: "mute",
  category: "Groupe",
  desc: "Seuls les admins peuvent écrire",
  run: groupSettingAction("announcement", "🔇 Groupe fermé : seuls les admins peuvent écrire."),
};
EOF

cat > plugins/unmute.js << 'EOF'
import { groupSettingAction } from "../lib/group.js";

export default {
  name: "unmute",
  category: "Groupe",
  desc: "Tout le monde peut écrire",
  run: groupSettingAction("not_announcement", "🔊 Groupe ouvert : tout le monde peut écrire."),
};
EOF

cat > plugins/link.js << 'EOF'
import { groupCtx } from "../lib/group.js";

export default {
  name: "link",
  category: "Groupe",
  desc: "Obtenir le lien d'invitation du groupe",
  run: async ({ sock, jid, sender, isAdmin }) => {
    const g = await groupCtx(sock, jid, sender);
    if (!g.isGroup) return "Commande réservée aux groupes.";
    if (!(isAdmin || g.isSenderAdmin)) return "Réservé aux admins du groupe.";
    if (!g.isBotAdmin) return "Je dois être admin du groupe pour faire ça.";
    return "https://chat.whatsapp.com/" + (await sock.groupInviteCode(jid));
  },
};
EOF

cat > plugins/groupinfo.js << 'EOF'
import { groupCtx } from "../lib/group.js";

export default {
  name: "groupinfo",
  category: "Groupe",
  desc: "Informations sur le groupe",
  run: async ({ sock, jid, sender }) => {
    const g = await groupCtx(sock, jid, sender);
    if (!g.isGroup) return "Commande réservée aux groupes.";
    const { subject, participants, creation, desc } = g.meta;
    const nbAdmins = participants.filter((p) => p.admin).length;
    return (
      `*👥 ${subject}*\n` +
      `Membres : ${participants.length}\n` +
      `Admins : ${nbAdmins}\n` +
      (creation ? `Créé le : ${new Date(creation * 1000).toLocaleDateString("fr-FR")}\n` : "") +
      (desc ? `\n📝 ${desc}` : "")
    );
  },
};
EOF

echo "OK : $(ls plugins | wc -l) plugins créés"
