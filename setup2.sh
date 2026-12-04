mkdir -p lib plugins

cat > lib/media.js << 'EOF'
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
EOF

cat > plugins/sticker.js << 'EOF'
import { Sticker, StickerTypes } from "wa-sticker-formatter";
import { findMedia, download } from "../lib/media.js";

export default {
  name: "sticker",
  category: "Média",
  desc: "Image en sticker (légende .sticker ou réponse à une image)",
  run: async ({ sock, m, jid, args, reply }) => {
    const found = findMedia(m, ["imageMessage"]);
    if (!found) return "Envoie une image avec la légende .sticker, ou réponds à une image avec .sticker";
    const buffer = await download(sock, found);
    const sticker = new Sticker(buffer, {
      pack: args.join(" ") || "Khv-bot",
      author: "Khv",
      type: StickerTypes.FULL,
      quality: 70,
    });
    await reply(jid, await sticker.toMessage(), m);
  },
};
EOF

cat > plugins/toimg.js << 'EOF'
import sharp from "sharp";
import { findMedia, download } from "../lib/media.js";

export default {
  name: "toimg",
  category: "Média",
  desc: "Sticker en image (réponds à un sticker)",
  run: async ({ sock, m, jid, reply }) => {
    const found = findMedia(m, ["stickerMessage"]);
    if (!found) return "Réponds à un sticker avec .toimg";
    const buffer = await download(sock, found);
    const png = await sharp(buffer).png().toBuffer();
    await reply(jid, { image: png, caption: "✅ Sticker converti" }, m);
  },
};
EOF

cat > plugins/pp.js << 'EOF'
import { getTargets } from "../lib/group.js";

export default {
  name: "pp",
  category: "Média",
  desc: "Photo de profil (toi, une mention ou une réponse)",
  run: async ({ sock, m, jid, reply }) => {
    let target = getTargets(m)[0];
    if (!target) {
      target = m.key.fromMe
        ? sock.user.id.split(":")[0] + "@s.whatsapp.net"
        : m.key.participant || jid;
    }
    try {
      const url = await sock.profilePictureUrl(target, "image");
      await reply(jid, { image: { url }, caption: `@${target.split("@")[0]}`, mentions: [target] }, m);
    } catch {
      return "Photo introuvable ou masquée.";
    }
  },
};
EOF

cat > plugins/meteo.js << 'EOF'
export default {
  name: "meteo",
  category: "Outils",
  desc: "Météo d'une ville (ex : .meteo Dakar)",
  run: async ({ args }) => {
    const ville = args.join(" ") || "Dakar";
    try {
      const r = await fetch(`https://wttr.in/${encodeURIComponent(ville)}?format=j1&lang=fr`, {
        signal: AbortSignal.timeout(8000),
      });
      if (!r.ok) return "Ville introuvable.";
      const j = await r.json();
      const c = j.current_condition[0];
      const zone = j.nearest_area?.[0]?.areaName?.[0]?.value || ville;
      const ciel = c.lang_fr?.[0]?.value || c.weatherDesc?.[0]?.value || "";
      return (
        `*🌤 Météo : ${zone}*\n` +
        `🌡 ${c.temp_C}°C (ressenti ${c.FeelsLikeC}°C)\n` +
        `☁ ${ciel}\n` +
        `💧 Humidité : ${c.humidity}%\n` +
        `💨 Vent : ${c.windspeedKmph} km/h`
      );
    } catch {
      return "Service météo indisponible, réessaie plus tard.";
    }
  },
};
EOF

cat > plugins/heure.js << 'EOF'
export default {
  name: "heure",
  category: "Outils",
  desc: "Date et heure (ex : .heure Europe/Paris)",
  run: async ({ args }) => {
    const tz = args[0] || "Africa/Dakar";
    try {
      const txt = new Date().toLocaleString("fr-FR", { timeZone: tz, dateStyle: "full", timeStyle: "short" });
      return `🕒 ${txt}\n(${tz})`;
    } catch {
      return "Fuseau invalide. Exemple : .heure Europe/Paris";
    }
  },
};
EOF

sed -i 's/"Groupe", "Fun"\]/"Groupe", "Média", "Fun"]/' plugins/menu.js

echo "OK : $(ls plugins | wc -l) fichiers dans plugins/"
