import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import pino from "pino";
import qrcode from "qrcode-terminal";
import makeWASocket, { useMultiFileAuthState, DisconnectReason } from "@whiskeysockets/baileys";
import { setSock } from "./api.js";
import { envoyerWebhook } from "./webhook.js";
import { lireReglage } from "./reglages.js";
import * as vv from "./vv.js";
import { demarrerPresence, arreterPresence } from "./presence.js";
import { compterMessage } from "./stats.js";
import { noterMessage } from "./activite.js";
import { verifierModeration, gererEvenementGroupe } from "./moderation.js";
import { attacher as attacherStatuts } from "./status-reader.js";

const chiffres = (v) => String(v ?? "").replace(/\D/g, "");
const estDynamique = (nom) => /^session_\d+$/.test(nom);
// Racine du projet : les dossiers vivent à côté du code, quel que soit le répertoire de lancement.
const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dossierDe = (nom) => path.join(RACINE, nom);
const marqueur = (nom) => path.join(dossierDe(nom), ".lie");
const estLie = (nom) => fs.existsSync(marqueur(nom));

function lireCreds(nom) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dossierDe(nom), "creds.json"), "utf8"));
  } catch {
    return null;
  }
}

function numeroDepuisCreds(nom) {
  const c = lireCreds(nom);
  const id = c?.me?.id;
  if (!c?.registered || !id) return null;
  return chiffres(String(id).split("@")[0].split(":")[0]) || null;
}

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

export function creerGestionnaire(config = {}) {
  const {
    plugins,
    pluginAliases = new Map(),
    PREFIXES = ["."],
    SUDO = [],
    SESSIONS = ["session"],
    MAX_AGE_SEC = 30,
    DEBUG = false,
    LOG_LEVEL = "silent",
    log = (...a) => console.log(...a),
  } = config;

  const sessions = new Map(); // nom du dossier -> entrée
  const MAX_SESSIONS = Number(process.env.MAX_SESSIONS) || 20;
  const parNumero = new Map(); // numéro -> nom du dossier
  const sentIds = new Set();
  const dbg = (...a) => DEBUG && log("[debug]", ...a);

  const logSession = (nom, ...a) => log(`[${nom}]`, ...a);

  // Préfixe courant : .setprefix le change à chaud (data/reglages.json),
  // sinon on retombe sur celui de la configuration.
  const prefixesActuels = () => {
    const perso = lireReglage("prefix", "");
    return perso ? [String(perso)] : PREFIXES;
  };

  // Réaction temporaire « j'aime » sur les commandes. Lue ici (après
  // dotenv.config dans index.js) et jamais bloquante : si elle échoue, la
  // commande s'exécute quand même.
  const REACT_ON = !["0", "false", "off", "non", "no"].includes(
    String(process.env.REACT_ON_COMMAND ?? "1").trim().toLowerCase()
  );
  const REACT_EMOJI = process.env.REACT_EMOJI || "👍";
  const REACT_DUREE_BRUTE = Number(process.env.REACT_DURATION_MS);
  const REACT_DUREE =
    Number.isFinite(REACT_DUREE_BRUTE) && REACT_DUREE_BRUTE >= 0 ? REACT_DUREE_BRUTE : 3000;
  const REACT_MAX_PAR_SEC = 5; // au plus 5 réactions par seconde (anti-rafale)

  function supprimerDossier(nom) {
    if (!/^session(_\d+)?$/.test(nom)) return;
    try {
      fs.rmSync(dossierDe(nom), { recursive: true, force: true });
    } catch (e) {
      logSession(nom, "Suppression du dossier impossible :", e.message);
    }
  }

  function trouver(numero) {
    const n = chiffres(numero);
    if (!n) return null;
    const nom = parNumero.get(n);
    if (nom) return sessions.get(nom) || null;
    for (const e of sessions.values()) {
      if (e.numero === n || e.numeroAttendu === n) return e;
    }
    return null;
  }

  function reserver(numero, nom) {
    const n = chiffres(numero);
    if (!n) return;
    const deja = parNumero.get(n);
    if (deja && deja !== nom) {
      const autre = sessions.get(deja);
      const etat = autre?.connecte ? "active" : "en cours";
      throw new Error(`Ce numéro a déjà une session ${etat} (« ${deja} »).`);
    }
    parNumero.set(n, nom);
  }

  function liberer(nom, numero) {
    const n = chiffres(numero);
    if (n && parNumero.get(n) === nom) parNumero.delete(n);
  }

  async function demarrer(entree, opts = {}) {
    const { nom } = entree;
    if (entree.arret) return;

    try {
      entree.sock?.end?.(undefined);
    } catch {}

    const { state, saveCreds } = await useMultiFileAuthState(dossierDe(nom));
    const sock = makeWASocket({
      auth: state,
      logger: pino({ level: LOG_LEVEL }),
    });

    entree.sock = sock;
    entree.etat = "connexion";
    entree.connecte = false;
    setSock(sock);

    // Lecture automatique des statuts (.status on) : ce bloc est le SEUL endroit
    // où un sock est créé (session principale, sessions multiples, reconnexion),
    // donc un seul appel suffit. Le module se protège lui-même contre la
    // double écoute (sock.__statusReader).
    attacherStatuts(sock);

    sock.ws?.on?.("CB:message", (node) => dbg(nom, "STANZA message", node.attrs));
    sock.ws?.on?.("CB:notification", (node) => dbg(nom, "STANZA notification", node.attrs));

    sock.ev.on("creds.update", saveCreds);

    // .anticall : rejette les appels entrants (désactivé par défaut).
    sock.ev.on("call", (appels) => {
      if (!lireReglage("anticall", false)) return;
      for (const appel of appels || []) {
        if (appel?.status !== "offer" || !appel.id) continue;
        const de = appel.chatId || appel.from || "";
        try {
          Promise.resolve(sock.rejectCall(appel.id, de)).catch(() => {});
        } catch {}
        const numeroOwner = chiffres(process.env.OWNER_NUMBER);
        if (numeroOwner) {
          Promise.resolve(
            sock.sendMessage(`${numeroOwner}@s.whatsapp.net`, {
              text: `📞 Appel ${appel.isVideo ? "vidéo " : ""}rejeté (.anticall) : ${de.split("@")[0] || "?"}`,
            })
          ).catch(() => {});
        }
        logSession(nom, "Appel rejeté :", de);
      }
    });

    const depuisCreds = numeroDepuisCreds(nom);
    if (depuisCreds && !entree.numeroAttendu) entree.numeroAttendu = depuisCreds;

    const numero =
      opts.numero ||
      entree.numeroAttendu ||
      depuisCreds ||
      process.env[`PAIR_${nom}`] ||
      (nom === "session" ? process.env.PAIR_NUMBER : "") ||
      "";

    if (numero) {
      const n = chiffres(numero);
      if (n && !parNumero.has(n)) parNumero.set(n, nom);
      if (n && !entree.numeroAttendu) entree.numeroAttendu = n;
    }

    async function reply(jid, content, quoted) {
      const sent = await sock.sendMessage(jid, content, quoted ? { quoted } : undefined);
      if (sent?.key?.id) {
        sentIds.add(sent.key.id);
        if (sentIds.size > 500) sentIds.delete(sentIds.values().next().value);
      }
      return sent;
    }

    if (!sock.authState.creds.registered && numero) {
      setTimeout(async () => {
        if (entree.arret || entree.sock !== sock) return;
        try {
          const code = await sock.requestPairingCode(numero);
          logSession(nom, "Code de liaison :", code);
          opts.onCode?.(code);
        } catch (e) {
          console.error(`[${nom}] Échec du code de liaison :`, e.message);
          opts.onError?.(e);
        }
      }, 3000);
    }

    sock.ev.on("connection.update", ({ connection, lastDisconnect, qr }) => {
      if (qr && !numero) {
        logSession(nom, "Scanne ce QR :");
        qrcode.generate(qr, { small: true });
      }

      if (connection === "open") {
        const num = chiffres((sock.user?.id || "").split("@")[0].split(":")[0]);
        if (!num) {
          logSession(nom, "Connecté sans identifiant utilisateur : session ignorée.");
          return;
        }
        const autreNom = parNumero.get(num);
        const autre = autreNom && autreNom !== nom ? sessions.get(autreNom) : null;

        if (autre) {
          logSession(
            nom,
            `Le numéro ${num} est déjà actif sur « ${autreNom} » : session arrêtée (un numéro = une session).`
          );
          entree.arret = true;
          entree.connecte = false;
          entree.etat = "doublon";
          liberer(nom, num);
          sessions.delete(nom);
          (async () => {
            try {
              if (estDynamique(nom)) await sock.logout();
              else sock.end(undefined);
            } catch {}
            if (estDynamique(nom)) supprimerDossier(nom);
          })();
          return;
        }

        entree.connecte = true;
        entree.etat = "connecte";
        entree.numero = num;
        entree.tentatives = 0;
        entree.restart = false;
        if (num) {
          entree.numeroAttendu = num;
          parNumero.set(num, nom);
        }
        logSession(nom, "Bot connecté :", num);
        // Mode « toujours en ligne » : repris depuis data/presence.json
        // (un intervalle par session, remplacé si déjà présent).
        try {
          if (demarrerPresence(sock)) logSession(nom, "Mode présence « en ligne » actif.");
        } catch (e) {
          console.error("[presence]", e?.message || e);
        }
        if (estDynamique(nom)) {
          try {
            fs.writeFileSync(marqueur(nom), "1");
          } catch {}
        }
        opts.onOpen?.({ nom, numero: num });
        return;
      }

      if (connection === "close") {
        entree.connecte = false;
        // On ne rafraîchit plus la présence sur un socket fermé (le redémarrage
        // le refera si data/presence.json est toujours actif).
        try {
          arreterPresence(sock);
        } catch {}
        if (entree.arret) return;

        const code = lastDisconnect?.error?.output?.statusCode;

        if (code === DisconnectReason.loggedOut) {
          entree.arret = true;
          entree.etat = "deconnecte";
          liberer(nom, entree.numero);
          liberer(nom, entree.numeroAttendu);
          sessions.delete(nom);
          supprimerDossier(nom);
          logSession(nom, "Déconnecté de WhatsApp : session supprimée.");
          opts.onClose?.({ definitive: true, code });
          return;
        }

        if (code === DisconnectReason.connectionReplaced) {
          entree.arret = true;
          entree.etat = "remplacee";
          liberer(nom, entree.numero);
          liberer(nom, entree.numeroAttendu);
          logSession(nom, "Session ouverte ailleurs (440) : arrêt sans reconnexion.");
          opts.onClose?.({ definitive: false, code });
          return;
        }

        if (estDynamique(nom) && !estLie(nom) && code !== DisconnectReason.restartRequired) {
          entree.arret = true;
          entree.etat = "non_liee";
          liberer(nom, entree.numeroAttendu);
          sessions.delete(nom);
          supprimerDossier(nom);
          logSession(nom, "Liaison non terminée : recommence depuis la page.");
          opts.onClose?.({ definitive: true, code });
          return;
        }

        // Reconnexion avec délai croissant (5 s, 10 s, 20 s, 40 s, 60 s max).
        // Le code 515 (redémarrage après pairing) déclenche une seule reconnexion rapide.
        let delai;
        if (code === DisconnectReason.restartRequired && !entree.restart) {
          entree.restart = true;
          delai = 1500;
        } else {
          delai = Math.min(5000 * 2 ** (entree.tentatives || 0), 60000);
          entree.tentatives = (entree.tentatives || 0) + 1;
        }

        logSession(nom, "Connexion fermée, code :", code, `→ reconnexion dans ${Math.round(delai / 1000)} s`);
        try {
          sock.ev.removeAllListeners?.();
        } catch {}
        clearTimeout(entree.timer);
        entree.timer = setTimeout(() => {
          if (!entree.arret) {
            demarrer(entree).catch((e) => logSession(nom, "Échec reconnexion :", e.message));
          }
        }, delai);
      }
    });

    // Budget de réactions de cette session : on ignore les réactions en trop
    // quand les commandes arrivent en rafale.
    let reactRecents = [];

    // Cooldown anti-spam : 3 s par utilisateur (l'owner passe devant).
    const cooldowns = new Map();
    const COOLDOWN_MS = 3000;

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
      // Vue unique : capturée dès réception (copie sur disque + envoi au numéro
      // du bot), pour TOUS les types d'événements, avant tout filtre et sans
      // await — WhatsApp supprime le média quelques secondes après l'ouverture.
      for (const m of messages) {
        try {
          vv.capturer(sock, m);
        } catch (e) {
          console.error("[vv]", e?.message || e);
        }
      }

      if (type !== "notify" && type !== "append") return;

      for (const m of messages) {
        try {
          if (!m?.message) continue;
          compterMessage();
          const jid = m.key.remoteJid;
          if (!jid) continue;

          // Expéditeur + owner : calculés une seule fois, réutilisés pour
          // l'activité des groupes, la modération et le traitement des commandes.
          const expediteur = m.key.fromMe
            ? String(sock.user?.id || "").split(":")[0].split("@")[0]
            : String(m.key.participant || jid).split("@")[0];
          const numeroOwner = chiffres(process.env.OWNER_NUMBER);
          const estProprietaire =
            m.key.fromMe ||
            (!!numeroOwner && expediteur === numeroOwner) ||
            SUDO.includes(expediteur);

          // Activité du groupe : compteurs uniquement (nombre + date), jamais le
          // contenu des messages.
          if (jid.endsWith("@g.us") && expediteur) {
            try {
              noterMessage(jid, expediteur, m.pushName || "");
            } catch (e) {
              console.error("[activite]", e?.message || e);
            }
          }

          // Statuts : lus par lib/status-reader.js (file d'attente sérialisée,
          // anti-doublon, retries). Ici on se contente de les exclure du
          // traitement des commandes — plus aucun readMessages ici.
          if (jid === "status@broadcast") continue;

          if (m.key.id && sentIds.has(m.key.id)) continue;

          // .autoread : marque le message comme lu, sans bloquer la suite.
          if (lireReglage("autoread", false)) {
            try {
              Promise.resolve(sock.readMessages([m.key])).catch(() => {});
            } catch {}
          }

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

          // Modération de groupe (antilien / antispam / antibot) — best effort :
          // en cas de doute, le message passe et l'erreur est loguée.
          if (jid.endsWith("@g.us")) {
            try {
              const bloque = await verifierModeration({
                sock,
                jid,
                sender: expediteur,
                text,
                m,
                estProprietaire,
              });
              if (bloque) continue;
            } catch (e) {
              console.error("[moderation]", e?.message || e);
            }
          }

          const PREFIX = prefixesActuels().find((p) => text.startsWith(p));
          if (!PREFIX) continue;

          const [commande, ...args] = text.slice(PREFIX.length).trim().split(/\s+/);
          const cle = (commande || "").toLowerCase();
          const plugin = plugins.get(cle) || pluginAliases.get(cle);
          if (!plugin) continue;

          const sender = expediteur;
          const isAdmin = m.key.fromMe || SUDO.includes(sender);

          // Mode privé : seul l'owner donne des commandes.
          if (lireReglage("mode", "public") === "prive" && !estProprietaire) continue;

          // Utilisateurs bannis du bot (.ban / .unban).
          const bans = lireReglage("bans", []);
          if (!estProprietaire && Array.isArray(bans) && bans.includes(sender)) continue;

          if (plugin.owner && !estProprietaire) continue;
          if (plugin.admin && !isAdmin) continue;

          // Cooldown anti-spam : 3 s entre deux commandes par utilisateur.
          if (!estProprietaire) {
            const maintenant = Date.now();
            const precedent = cooldowns.get(sender) || 0;
            if (maintenant - precedent < COOLDOWN_MS) continue;
            cooldowns.set(sender, maintenant);
            if (cooldowns.size > 1000) {
              for (const [k, t] of cooldowns) {
                if (maintenant - t > COOLDOWN_MS) cooldowns.delete(k);
              }
            }
          }

          // Réaction temporaire : envoyée sans await pour ne jamais retarder la
          // commande, retrait après REACT_DUREE, tout en try/catch silencieux.
          if (lireReglage("autoreact", REACT_ON)) {
            try {
              const maintenant = Date.now();
              reactRecents = reactRecents.filter((t) => maintenant - t < 1000);
              if (reactRecents.length < REACT_MAX_PAR_SEC) {
                reactRecents.push(maintenant);
                Promise.resolve(
                  sock.sendMessage(jid, { react: { text: REACT_EMOJI, key: m.key } })
                ).catch(() => {});
                if (REACT_DUREE > 0) {
                  const minuteur = setTimeout(() => {
                    try {
                      Promise.resolve(
                        sock.sendMessage(jid, { react: { text: "", key: m.key } })
                      ).catch(() => {});
                    } catch {}
                  }, REACT_DUREE);
                  minuteur.unref?.();
                }
              }
            } catch {}
          }

          logSession(nom, `Commande : ${PREFIX}${commande} | de : ${sender} | chat : ${jid}`);

          const result = await plugin.run({
            sock,
            m,
            jid,
            args,
            sender,
            isAdmin,
            plugins,
            PREFIX,
            reply,
            session: nom,
            command: cle,
            sessions: api,
          });
          if (result) await reply(jid, { text: String(result) }, m);
        } catch (e) {
          console.error(`[${nom}] Erreur commande :`, e);
          try {
            await reply(m.key.remoteJid, { text: "Erreur, réessaie." }, m);
          } catch {}
        }
      }
    });

    // Bienvenue / au revoir : envoyés en best-effort, jamais bloquants.
    sock.ev.on("groupParticipantsUpdate", async (ev) => {
      try {
        await gererEvenementGroupe(sock, ev);
      } catch (e) {
        console.error("[groupe]", e?.message || e);
      }
    });
  }

  async function startSession(numero, opts = {}) {
    const n = chiffres(numero);
    if (n.length < 8 || n.length > 15) {
      throw new Error("Numéro invalide (indicatif inclus, sans +).");
    }
   const actives = [...sessions.values()].filter((e) => !e.arret).length;
if (actives >= MAX_SESSIONS) {
  throw new Error("Le bot est complet pour le moment, réessaie plus tard.");
}


    const existante = trouver(n);
    if (existante) {
      const etat = existante.connecte ? "active" : "en cours";
      throw new Error(`Ce numéro a déjà une session ${etat} (« ${existante.nom} »).`);
    }

    const nom = `session_${n}`;
    if (sessions.has(nom)) {
      throw new Error("Ce numéro a déjà une session active.");
    }

    const dossier = dossierDe(nom);
    if (fs.existsSync(dossier)) {
      const credsNum = numeroDepuisCreds(nom);
      const valide = estLie(nom) || credsNum === n;
      if (valide) {
        // Dossier créé par une version précédente : on le marque pour la reprise au démarrage.
        if (!estLie(nom)) {
          try {
            fs.mkdirSync(dossier, { recursive: true });
            fs.writeFileSync(marqueur(nom), "1");
          } catch {}
        }
        throw new Error(
          `Ce numéro est déjà lié (session ${nom}). Redémarre le bot pour la reprendre ou utilise .delsession ${n}.`
        );
      }
      logSession(nom, "Dossier de liaison incomplet supprimé.");
      supprimerDossier(nom);
    }

    const entree = {
      nom,
      numeroAttendu: n,
      numero: null,
      sock: null,
      connecte: false,
      etat: "attente",
      arret: false,
      timer: null,
      tentatives: 0,
      restart: false,
      debut: Date.now(),
      creation: opts.creation !== false,
    };

    sessions.set(nom, entree);
    try {
      reserver(n, nom);
    } catch (e) {
      sessions.delete(nom);
      throw e;
    }

    return await new Promise((resolve, reject) => {
      let timer;
      const echouer = (e) => {
        clearTimeout(timer);
        entree.arret = true;
        liberer(nom, n);
        try {
          arreterPresence(entree.sock);
        } catch {}
        try {
          entree.sock?.end?.(undefined);
        } catch {}
        if (!estLie(nom)) supprimerDossier(nom);
        sessions.delete(nom);
        reject(e);
      };

      timer = setTimeout(() => echouer(new Error("Délai dépassé, réessaie.")), 30000);

      demarrer(entree, {
        numero: n,
        onCode: (code) => {
          clearTimeout(timer);
          resolve(code);
        },
        onError: echouer,
      }).catch(echouer);
    });
  }

  async function stopSession(numero) {
    const entree = trouver(numero);
    if (!entree) throw new Error("Session introuvable.");

    entree.arret = true;
    entree.connecte = false;
    entree.etat = "arret";
    clearTimeout(entree.timer);
    try {
      arreterPresence(entree.sock);
    } catch {}

    liberer(entree.nom, entree.numero);
    liberer(entree.nom, entree.numeroAttendu);

    try {
      await entree.sock?.logout?.();
    } catch {
      try {
        entree.sock?.end?.(undefined);
      } catch {}
    }
    try {
      entree.sock?.ev?.removeAllListeners?.();
    } catch {}

    sessions.delete(entree.nom);
    supprimerDossier(entree.nom);

    const restante = [...sessions.values()].find((e) => e.connecte && e.sock);
    if (restante?.sock) setSock(restante.sock);

    return entree.nom;
  }

  function listSessions() {
    return [...sessions.values()]
      .filter((e) => e.connecte && e.numero)
      .map((e) => e.numero)
      .sort();
  }

  function detailsSessions() {
    return [...sessions.values()].map((e) => ({
      numero: e.numero || e.numeroAttendu || null,
      dossier: e.nom,
      etat: e.etat,
      connecte: !!e.connecte,
    }));
  }

  function trouverSession(numero) {
    const e = trouver(numero);
    if (!e) return null;
    return {
      numero: e.numero || e.numeroAttendu || null,
      dossier: e.nom,
      etat: e.etat,
      connecte: !!e.connecte,
    };
  }

  async function restaurer() {
    const noms = new Set();
    for (const nom of SESSIONS) noms.add(nom);

    let dossiers = [];
    try {
      dossiers = fs
        .readdirSync(process.cwd())
        .filter((d) => /^session_\d+$/.test(d) && (estLie(d) || numeroDepuisCreds(d)))
        .sort();
    } catch {}
    for (const nom of dossiers) noms.add(nom);

    for (const nom of noms) {
      if (sessions.has(nom)) continue;
      if (!fs.existsSync(dossierDe(nom))) {
        // Une session fixe sans dossier n'est pas une erreur : on reste silencieux.
        if (estDynamique(nom)) logSession(nom, "Dossier introuvable, session ignorée.");
        continue;
      }

      const depuisCreds = numeroDepuisCreds(nom);
      const depuisDossier = estDynamique(nom) ? chiffres(nom.slice("session_".length)) : null;
      const numero = depuisCreds || depuisDossier;

      // Une session dynamique sans creds valides n'est pas reprise.
      if (estDynamique(nom) && !depuisCreds) {
        logSession(nom, "Session dynamique invalide (creds absents), ignorée.");
        continue;
      }

      if (numero && parNumero.has(numero)) {
        logSession(
          nom,
          `Ignorée : le numéro ${numero} a déjà une session (« ${parNumero.get(numero)} »).`
        );
        continue;
      }

      const entree = {
        nom,
        numeroAttendu: numero || null,
        numero: depuisCreds || null,
        sock: null,
        connecte: false,
        etat: "attente",
        arret: false,
        timer: null,
        tentatives: 0,
        restart: false,
        debut: Date.now(),
        creation: false,
      };

      sessions.set(nom, entree);
      if (numero) parNumero.set(numero, nom);

      demarrer(entree).catch((e) => {
        logSession(nom, "Échec du démarrage :", e.message);
      });
    }
  }

  // Supprime les sessions jamais validées (code non saisi) plus vieilles que le TTL.
  function nettoyerNonValidees(ttlMinutes = 5) {
    const ttlMs = Math.max(1, Number(ttlMinutes) || 5) * 60 * 1000;
    const limite = Date.now() - ttlMs;
    let nettoyees = 0;

    for (const e of [...sessions.values()]) {
      // Seules les sessions dynamiques (session_<numéro>) sont concernées : les
      // sessions fixes (SESSIONS / PAIR_NUMBER) restent gérées par l'utilisateur.
      if (!estDynamique(e.nom)) continue;
      if (estLie(e.nom) || numeroDepuisCreds(e.nom)) continue;
      if ((e.debut || Date.now()) > limite) continue;

      e.arret = true;
      e.connecte = false;
      e.etat = "expiree";
      clearTimeout(e.timer);
      try {
        arreterPresence(e.sock);
      } catch {}
      liberer(e.nom, e.numeroAttendu);
      try {
        e.sock?.ev?.removeAllListeners?.();
      } catch {}
      try {
        e.sock?.end?.(undefined);
      } catch {}
      sessions.delete(e.nom);
      supprimerDossier(e.nom);
      logSession(e.nom, `Liaison jamais validée après ${Math.round(ttlMs / 60000)} min : session fermée et supprimée.`);
      nettoyees++;
    }

    // Dossiers orphelins laissés par un arrêt brutal.
    try {
      for (const d of fs.readdirSync(RACINE)) {
        if (!/^session_\d+$/.test(d)) continue;
        if (sessions.has(d) || estLie(d) || numeroDepuisCreds(d)) continue;
        if (fs.statSync(dossierDe(d)).mtimeMs > limite) continue;
        supprimerDossier(d);
        logSession(d, "Dossier de liaison jamais validée : supprimé.");
        nettoyees++;
      }
    } catch {}

    return nettoyees;
  }

  // Arrêt propre : ferme les sockets sans déconnecter les sessions déjà validées.
  async function fermerToutes() {
    for (const e of [...sessions.values()]) {
      e.arret = true;
      e.connecte = false;
      e.etat = "arret";
      clearTimeout(e.timer);
      try {
        arreterPresence(e.sock);
      } catch {}
      try {
        e.sock?.ev?.removeAllListeners?.();
      } catch {}
      try {
        e.sock?.end?.(undefined);
      } catch {}
      e.sock = null;
    }
  }

  const api = {
    startSession,
    stopSession,
    listSessions,
    detailsSessions,
    trouverSession,
    restaurer,
    nettoyerNonValidees,
    fermerToutes,
  };

  return api;
}
