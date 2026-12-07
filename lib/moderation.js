// ============================================
// MODÉRATION DE GROUPE — antilien, antispam, antibot + bienvenue/au revoir.
// Règles : best effort (jamais de crash), owner toujours exempt, suppressions
// ignorées si le bot n'est pas admin. Réglages stockés dans data/reglages.json.
// ============================================
import { lireReglage } from "./reglages.js";

const TTL_ADMINS_MS = 60000; // cache des métadonnées de groupe
const FENETRE_MS = 10000; // antispam : fenêtre de 10 s
const MAX_MESSAGES = 8; // antispam : max de messages dans la fenêtre

const cacheAdmins = new Map(); // gid -> { ts, admins:Set, botAdmin }
const floods = new Map(); // gid|numéro -> [horodatages]

const clean = (id) => String(id || "").split(":")[0].split("@")[0];

// Admins du groupe (cache 60 s) : une seule requête par groupe et par minute.
async function infosGroupe(sock, gid) {
  const c = cacheAdmins.get(gid);
  if (c && Date.now() - c.ts < TTL_ADMINS_MS) return c;
  const meta = await sock.groupMetadata(gid);
  const admins = new Set();
  for (const p of meta.participants || []) {
    if (!p.admin) continue;
    [p.id, p.pn, p.lid, p.phoneNumber].forEach((x) => x && admins.add(clean(x)));
  }
  const botIds = [sock.user?.id, sock.user?.lid].filter(Boolean).map(clean);
  const entree = { ts: Date.now(), admins, botAdmin: botIds.some((b) => admins.has(b)) };
  cacheAdmins.set(gid, entree);
  return entree;
}

const contientLien = (t) => /(https?:\/\/|www\.|chat\.whatsapp\.com\/)/i.test(String(t || ""));

// Supprime un message, silencieusement si ce n'est pas possible.
async function supprimer(sock, gid, m) {
  try {
    await sock.sendMessage(gid, { delete: m.key });
    return true;
  } catch (e) {
    console.error("[moderation] suppression impossible :", e?.message || e);
    return false;
  }
}

// Renvoie true si le message doit être ignoré (traitement stoppé).
export async function verifierModeration({ sock, jid, sender, text, m, estProprietaire }) {
  if (estProprietaire || !sender) return false; // l'owner passe toujours

  // --- Antibot : liste manuelle de numéros à écarter (protection simple et
  // honnête : aucune détection automatique fiable n'existe).
  try {
    const cfg = lireReglage(`antibot:${jid}`, null);
    if (cfg && cfg.on && Array.isArray(cfg.nums) && cfg.nums.includes(sender)) {
      try {
        await sock.groupParticipantsUpdate(jid, [`${sender}@s.whatsapp.net`], "remove");
      } catch (e) {
        console.error("[moderation] kick antibot :", e?.message || e);
      }
      await supprimer(sock, jid, m);
      return true;
    }
  } catch (e) {
    console.error("[moderation] antibot :", e?.message || e);
  }

  // --- Antilien : les non-admins n'ont pas le droit de poster de lien.
  try {
    if (lireReglage(`antilink:${jid}`, false) && contientLien(text)) {
      const g = await infosGroupe(sock, jid);
      if (g.admins.has(sender)) return false;
      await supprimer(sock, jid, m);
      return true;
    }
  } catch (e) {
    console.error("[moderation] antilink :", e?.message || e);
  }

  // --- Antispam : plus de MAX_MESSAGES messages en FENETRE_MS.
  try {
    if (lireReglage(`antispam:${jid}`, false)) {
      const cle = `${jid}|${sender}`;
      const maintenant = Date.now();
      const suite = (floods.get(cle) || []).filter((t) => maintenant - t < FENETRE_MS);
      suite.push(maintenant);
      floods.set(cle, suite);
      if (floods.size > 5000) {
        for (const [k, v] of floods) {
          if (!v.length || maintenant - v[v.length - 1] > FENETRE_MS) floods.delete(k);
        }
      }
      if (suite.length > MAX_MESSAGES) {
        await supprimer(sock, jid, m);
        return true;
      }
    }
  } catch (e) {
    console.error("[moderation] antispam :", e?.message || e);
  }

  return false;
}

// Événements d'entrée/sortie du groupe -> bienvenue / au revoir (si activés).
export async function gererEvenementGroupe(sock, ev) {
  const evts = Array.isArray(ev) ? ev : ev?.events || [ev];
  for (const e of evts) {
    try {
      if (!e?.id || !e?.action) continue;
      if (e.action !== "add" && e.action !== "remove") continue;
      const cle = e.action === "add" ? "welcome" : "goodbye";
      if (!lireReglage(`${cle}:${e.id}`, false)) continue;

      const cibles = (e.participants || []).filter(Boolean);
      if (!cibles.length) continue;
      const mentions = cibles.map((c) => (String(c).includes("@") ? c : `${c}@s.whatsapp.net`));
      const noms = mentions.map((x) => "@" + clean(x)).join(", ");
      const texte =
        e.action === "add"
          ? `👋 Bienvenue ${noms} ! Ravi de te voir ici.`
          : `👋 Au revoir ${noms} ! À bientôt.`;

      await sock.sendMessage(e.id, { text: texte, mentions });
    } catch (err) {
      console.error("[groupe] événement :", err?.message || err);
    }
  }
}
