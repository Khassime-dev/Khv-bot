// ============================================
// STATS DE GROUPE (partie 5) — compteurs de lib/activite.js.
// Aucun contenu de message n'est stocké, seulement : nombre + date + nom.
// Commandes : .activite .top .semaine .moi .inactifs
// ============================================
import { resumeSemaine, resumeDetaille, statsMembre, inactifs } from "../lib/activite.js";
import { groupCtx } from "../lib/group.js";

const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const MEDAILLES = ["🥇", "🥈", "🥉"];

const chiffres = (v) => String(v ?? "").replace(/\D/g, "");
const estGroupe = (jid) => String(jid || "").endsWith("@g.us");
const PRIVE = "❌ Commande réservée aux groupes.";

const identite = (m) => (m.nom ? `${m.nom} (${String(m.numero).slice(-4)})` : String(m.numero));
const depuisLundi = (t) => new Date(t).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" });

function estOwner(sender) {
  const o = chiffres(process.env.OWNER_NUMBER);
  return !!o && chiffres(sender) === o;
}

function classement(membres, n = 5) {
  return membres.slice(0, n).map((m, i) => {
    const med = MEDAILLES[i] || `${i + 1}.`;
    return `${med} ${identite(m)} — ${m.n} message${m.n > 1 ? "s" : ""}`;
  });
}

const activite = {
  name: "activite",
  category: "Groupe",
  desc: "Résumé de l'activité de la semaine du groupe",
  run: async ({ jid }) => {
    try {
      if (!estGroupe(jid)) return PRIVE;
      const r = resumeSemaine(jid);
      const lignes = [
        `📅 *Activité de la semaine* (${r.semaine}, depuis le ${depuisLundi(r.debut)})`,
        "",
        `💬 Messages : ${r.total}`,
        `👥 Membres actifs : ${r.membres.length}`,
      ];
      if (r.total > 0) {
        lignes.push("", "🏅 *Top 5 :*", ...classement(r.membres, 5));
      } else {
        lignes.push("", "Aucun message enregistré pour l'instant.");
      }
      return lignes.join("\n");
    } catch (e) {
      console.error("[activite]", e.message);
      return "❌ Activité indisponible pour l'instant.";
    }
  },
};

const top = {
  name: "top",
  category: "Groupe",
  desc: "Top 5 des membres les plus actifs (.top [n])",
  run: async ({ jid, args }) => {
    try {
      if (!estGroupe(jid)) return PRIVE;
      const n = Math.min(20, Math.max(1, parseInt(args[0], 10) || 5));
      const r = resumeSemaine(jid);
      if (!r.membres.length) return "📭 Aucun message enregistré cette semaine.";
      return [
        `🏆 *Top ${Math.min(n, r.membres.length)} des plus actifs* (${r.semaine})`,
        "",
        ...classement(r.membres, n),
      ].join("\n");
    } catch (e) {
      console.error("[top]", e.message);
      return "❌ Classement indisponible.";
    }
  },
};

const semaine = {
  name: "semaine",
  category: "Groupe",
  desc: "Messages de la semaine, jour le plus actif, heure de pic",
  run: async ({ jid }) => {
    try {
      if (!estGroupe(jid)) return PRIVE;
      const r = resumeDetaille(jid);
      if (!r.total) return `📭 Aucun message cette semaine (${r.semaine}).`;

      const jour = r.jourActif >= 0 ? JOURS[r.jourActif] : "?";
      const heure = r.heurePic >= 0 ? `${String(r.heurePic).padStart(2, "0")}h` : "?";
      return [
        `🗓️ *Semaine ${r.semaine}* (depuis le ${depuisLundi(r.debut)})`,
        "",
        `💬 Total : ${r.total} messages`,
        `👥 Membres actifs : ${r.actifs}`,
        `📅 Jour le plus actif : ${jour} (${r.nbJourActif} messages)`,
        `⏰ Heure de pic : ${heure} (${r.nbHeurePic} messages)`,
      ].join("\n");
    } catch (e) {
      console.error("[semaine]", e.message);
      return "❌ Statistiques indisponibles.";
    }
  },
};

const moi = {
  name: "moi",
  category: "Groupe",
  desc: "Tes statistiques dans ce groupe",
  run: async ({ jid, sender }) => {
    try {
      if (!estGroupe(jid)) return PRIVE;
      const s = statsMembre(jid, sender);
      if (!s.n) {
        return `📭 Aucun message de ta part cette semaine (${s.semaine}).\nSois le premier à écrire !`;
      }
      const dernier = s.dernier
        ? `il y a ${Math.max(1, Math.round((Date.now() - s.dernier) / 60000))} min`
        : "—";
      return [
        `👤 *Tes stats* (${s.semaine})`,
        "",
        `💬 Messages : ${s.n}`,
        `🏆 Rang : ${s.rang}e sur ${s.actifs} membres actifs`,
        `🕐 Dernier message : ${dernier}`,
      ].join("\n");
    } catch (e) {
      console.error("[moi]", e.message);
      return "❌ Stats indisponibles.";
    }
  },
};

const cmdInactifs = {
  name: "inactifs",
  category: "Groupe",
  desc: "Membres sans message depuis 7 jours (admins)",
  run: async ({ sock, jid, sender, isAdmin }) => {
    try {
      if (!estGroupe(jid)) return PRIVE;
      if (!(isAdmin || estOwner(sender))) return "❌ Réservé aux admins du groupe.";

      const g = await groupCtx(sock, jid, sender);
      if (!g.isGroup) return PRIVE;

      // Toutes les clés connues de chaque membre (numéro, LID…), pour retrouver
      // ses messages quel que soit l'identifiant utilisé.
      const parMembre = new Map();
      for (const p of g.meta.participants || []) {
        const cles = [p.id, p.pn, p.lid, p.phoneNumber]
          .filter(Boolean)
          .map((x) => String(x).split(":")[0].split("@")[0]);
        if (!cles.length) continue;
        const rep = cles.find((c) => c.length >= 10) || cles[0];
        parMembre.set(rep, [...new Set(cles)]);
      }

      const sans = inactifs(jid, parMembre, 7);
      if (!sans.length) return "✅ Tous les membres ont écrit cette semaine (7 derniers jours).";

      const lignes = [`😴 *Inactifs depuis 7 jours (${sans.length})*`, ""];
      for (const s of sans.slice(0, 40)) {
        const q = s.dernier
          ? `dernier : ${new Date(s.dernier).toLocaleDateString("fr-FR")}`
          : "jamais vu";
        lignes.push(`• ${s.numero} — ${q}`);
      }
      if (sans.length > 40) lignes.push(`… et ${sans.length - 40} autres.`);
      let sortie = lignes.join("\n");
      if (sortie.length > 6000) sortie = sortie.slice(0, 6000) + "\n…";
      return sortie;
    } catch (e) {
      console.error("[inactifs]", e.message);
      return "❌ Liste impossible à établir.";
    }
  },
};

export default [activite, top, semaine, moi, cmdInactifs];
