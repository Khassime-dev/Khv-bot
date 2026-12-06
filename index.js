import pino from "pino";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import makeWASocket, { useMultiFileAuthState, DisconnectReason } from "@whiskeysockets/baileys";
import qrcode from "qrcode-terminal";
import { lancerWeb } from "./lib/web.js";
import { obtenirCle } from "./lib/cle.js";
import { setSock, cleApi } from "./lib/api.js";
import { envoyerWebhook } from "./lib/webhook.js";
import { lireReglage } from "./lib/reglages.js";



dotenv.config({ path: "config.env" });
process.env.PAIR_KEY = obtenirCle();
console.log("🔑 Clé de connexion :", process.env.PAIR_KEY);

console.log("🔌 Clé API :", cleApi());

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PREFIXES = (process.env.PREFIX || ".").split(",").map((s) => s.trim()).filter(Boolean);
const SUDO = (process.env.SUDO || "").split(",").map((s) => s.trim()).filter(Boolean);
const SESSIONS = (process.env.SESSIONS || "session").split(",").map((s) => s.trim()).filter(Boolean);
const MAX_AGE_SEC = 30;
const DEBUG = process.env.BOT_DEBUG === "1";
const LOG_LEVEL = process.env.LOG_LEVEL || "silent";

const dbg = (...a) => DEBUG && console.log("[debug]", ...a);

// ---------- Chargement des plugins ----------
const plugins = new Map();
const pluginsDir = path.join(__dirname, "plugins");

if (!fs.existsSync(pluginsDir)) {
  console.warn("Dossier plugins/ introuvable :", pluginsDir);
} else {
  for (const f of fs.readdirSync(pluginsDir).filter((f) => f.endsWith(".js"))) {
    try {
      const mod = await import(pathToFileURL(path.join(pluginsDir, f)).href);
      const p = mod.default;
      if (!p?.name || typeof p.run !== "function") {
        console.warn(`Plugin ignoré (name/run manquant) : ${f}`);
        continue;
      }
      plugins.set(p.name.toLowerCase(), p);
    } catch (e) {
      console.error(`Erreur de chargement du plugin ${f} :`, e.message);
    }
  }
}
console.log("Plugins chargés :", [...plugins.keys()].join(", ") || "aucun");

// ---------- Utilitaires ----------
const sentIds = new Set();
const timers = {};
const socks = new Map();
const actives = new Set();
const connectes = new Map(); // session -> numéro
const arretes = new Set();

const estDynamique = (nom) => nom.startsWith("session_");
const marqueur = (nom) => path.join(process.cwd(), nom, ".lie");
const estLie = (nom) => fs.existsSync(marqueur(nom));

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
    ""
  );
}

// ---------- Démarrage d'une session ----------
async function start(nom, opts = {}) {
  const log = (...a) => console.log(`[${nom}]`, ...a);

  const { state, saveCreds } = await useMultiFileAuthState(nom);
  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: LOG_LEVEL }),
  });
  setSock(sock);

  // Trace des stanzas brutes (messages reçus/en-tête) quand BOT_DEBUG=1
  sock.ws?.on?.("CB:message", (node) => dbg(nom, "STANZA message", node.attrs));
  sock.ws?.on?.("CB:notification", (node) => dbg(nom, "STANZA notification", node.attrs));

  socks.set(nom, sock);

  sock.ev.on("creds.update", saveCreds);

  async function reply(jid, content, quoted) {
    const sent = await sock.sendMessage(jid, content, quoted ? { quoted } : undefined);
    if (sent?.key?.id) {
      sentIds.add(sent.key.id);
      if (sentIds.size > 500) sentIds.delete(sentIds.values().next().value);
    }
    return sent;
  }

  // Liaison par code : numéro de la page web, sinon PAIR_<nom> (ou PAIR_NUMBER pour "session")
  const numero = opts.numero || process.env[`PAIR_${nom}`] || (nom === "session" ? process.env.PAIR_NUMBER : "");
  if (!sock.authState.creds.registered && numero) {
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(numero);
        log("Code de liaison :", code);
        opts.onCode?.(code);
      } catch (e) {
        console.error(`[${nom}] Échec du code de liaison :`, e.message);
        opts.onError?.(e);
      }
    }, 3000);
  }

  // ----- Connexion -----
  sock.ev.on("connection.update", ({ connection, lastDisconnect, qr }) => {
    if (qr && !numero) {
      log("Scanne ce QR :");
      qrcode.generate(qr, { small: true });
    }

    
if (connection === "open") {
  const num = (sock.user?.id || "").split(":")[0].split("@")[0];
  const autre = [...connectes.entries()].find(([n, v]) => n !== nom && v === num);

  if (autre) {
    log(`Le numéro ${num} est déjà actif sur « ${autre[0]} » : session arrêtée (un numéro = une session).`);
    arretes.add(nom);
    actives.delete(nom);
    (async () => {
      if (estDynamique(nom)) {
        try {
          await sock.logout();
        } catch {}
        fs.rmSync(path.join(process.cwd(), nom), { recursive: true, force: true });
      } else {
        try {
          sock.end(undefined);
        } catch {}
        log(`Pour la retirer définitivement : supprime le dossier ${nom}/ ou enlève-la de SESSIONS.`);
      }
    })();
    return;
  }

  connectes.set(nom, num);
  log("Bot connecté :", num);
  if (estDynamique(nom)) {
    try {
      fs.writeFileSync(marqueur(nom), "1");
    } catch {}
  }
}

 connectes.delete(nom);
    if (connection === "close") {
      if (arretes.has(nom)) return;
      const code = lastDisconnect?.error?.output?.statusCode;

      if (code === DisconnectReason.loggedOut) {
        actives.delete(nom);
        if (estDynamique(nom)) {
          fs.rmSync(path.join(process.cwd(), nom), { recursive: true, force: true });
          return log("Déconnecté de WhatsApp : session supprimée, relie-la depuis la page.");
        }
        return log(`Déconnecté de WhatsApp : supprime le dossier ${nom}/ puis relance.`);
      }
      if (code === DisconnectReason.connectionReplaced) {
        return log("Session ouverte ailleurs (440) : arrêt. Ferme les autres instances.");
      }
      if (estDynamique(nom) && !estLie(nom) && code !== DisconnectReason.restartRequired) {
        actives.delete(nom);
        return log("Liaison non terminée : recommence depuis la page.");
      }

      log("Connexion fermée, code :", code, "→ reconnexion dans 5 s");
      sock.ev.removeAllListeners?.();
      clearTimeout(timers[nom]);
      timers[nom] = setTimeout(() => start(nom), 5000);
    }
  });

  // ----- Messages -----
  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    dbg(
      nom,
      "EVENT",
      type,
      messages.map((m) => ({
        id: m.key?.id,
        fromMe: m.key?.fromMe,
        jid: m.key?.remoteJid,
        aMessage: !!m.message,
        ts: m.messageTimestamp,
      }))
    );
    if (type !== "notify" && type !== "append") return;

    for (const m of messages) {
      try {
        if (!m?.message) continue;
        const jid = m.key.remoteJid;
        if (!jid) continue;
if (jid === "status@broadcast") {
  if (lireReglage("statusAuto") && !m.key.fromMe) {
    try {
      await sock.readMessages([m.key]);
    } catch {}
  }
  continue;
}

        if (m.key.id && sentIds.has(m.key.id)) continue;

        const age = Date.now() / 1000 - Number(m.messageTimestamp || 0);
        dbg(nom, "AGE", Math.round(age), "s");
        if (age > MAX_AGE_SEC) continue;

        const reponseWebhook = await envoyerWebhook(m);
        if (reponseWebhook) {
          try {
            await reply(jid, { text: reponseWebhook }, m);
          } catch (e) {
            console.error(`[${nom}] Erreur envoi réponse webhook :`, e.message);
          }
        }

        const text = getText(unwrap(m.message)).trim();
        dbg(nom, "TEXTE", JSON.stringify(text));
        if (!text) continue;

        const PREFIX = PREFIXES.find((p) => text.startsWith(p));
        if (!PREFIX) continue;

        const [name, ...args] = text.slice(PREFIX.length).trim().split(/\s+/);
        const plugin = plugins.get((name || "").toLowerCase());
        if (!plugin) continue;

        const sender = m.key.fromMe
          ? sock.user.id.split(":")[0].split("@")[0]
          : (m.key.participant || jid).split("@")[0];
        const isAdmin = m.key.fromMe || SUDO.includes(sender);
        if (plugin.admin && !isAdmin) continue;

        log(`Commande : ${PREFIX}${name} | de : ${sender} | chat : ${jid}`);

        const result = await plugin.run({ sock, m, jid, args, sender, isAdmin, plugins, PREFIX, reply, session: nom });
        if (result) await reply(jid, { text: String(result) }, m);
      } catch (e) {
        console.error(`[${nom}] Erreur commande :`, e);
        try {
          await reply(m.key.remoteJid, { text: "Erreur, réessaie." }, m);
        } catch {}
      }
    }
  });
}

// ---------- Liaison depuis la page web ----------
function lier(numero) {
  return new Promise((resolve, reject) => {
    const nom = `session_${numero}`;
    const chiffres = String(numero).replace(/\D/g, "");
if ([...connectes.values()].includes(chiffres)) {
  return reject(new Error("Ce numéro a déjà une session active."));
}

    if (actives.has(nom) || estLie(nom)) {
      return reject(new Error("Ce numéro est déjà lié."));
    }
    arretes.delete(nom);
    actives.add(nom);

    const annuler = (e) => {
      arretes.add(nom);
      actives.delete(nom);
      try {
        socks.get(nom)?.end?.(undefined);
      } catch {}
      reject(e);
    };
    const timer = setTimeout(() => annuler(new Error("Délai dépassé, réessaie.")), 30000);

    start(nom, {
      numero,
      onCode: (c) => {
        clearTimeout(timer);
        resolve(c);
      },
      onError: (e) => {
        clearTimeout(timer);
        annuler(e);
      },
    }).catch((e) => {
      clearTimeout(timer);
      annuler(e);
    });
  });
}

// ---------- Lancement ----------
const dynamiques = fs
  .readdirSync(process.cwd())
  .filter((d) => estDynamique(d) && estLie(d));

for (const nom of new Set([...SESSIONS, ...dynamiques])) {
  actives.add(nom);
  start(nom);
}
console.log("Sessions :", [...actives].join(", "));

lancerWeb(lier);
