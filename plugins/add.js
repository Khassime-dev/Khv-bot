// Ajouter un membre au groupe : par numéro, mention ou réponse.
import { groupCtx, getTargets } from "../lib/group.js";

// Traduction simple des erreurs WhatsApp (groupe verrouillé, numéro invalide…).
function traduireErreur(e) {
  const msg = String(e?.message || e || "").toLowerCase();
  if (/not authorized|not-authorized|forbidden|locked/.test(msg))
    return "❌ Impossible : le groupe est verrouillé ou je n'ai pas les droits.";
  if (/already|exists|duplicate/.test(msg)) return "❌ Ce membre est déjà dans le groupe.";
  if (/too many|rate|limit/.test(msg)) return "❌ Limite atteinte, réessaie dans un instant.";
  if (/not in group|not-found|invalid|bad number/.test(msg))
    return "❌ Numéro introuvable ou invalide.";
  return "❌ Impossible d'ajouter ce membre (groupe verrouillé ou numéro invalide).";
}

export default {
  name: "add",
  category: "Groupe",
  desc: "Ajouter un membre au groupe par numéro, mention ou réponse",
  run: async ({ sock, jid, args, sender, isAdmin, m }) => {
    try {
      const g = await groupCtx(sock, jid, sender);
      if (!g.isGroup) return "❌ Commande réservée aux groupes.";
      if (!(isAdmin || g.isSenderAdmin)) return "❌ Réservé aux admins du groupe.";
      if (!g.isBotAdmin) return "❌ Je dois être admin du groupe pour faire ça.";

      let cibles = getTargets(m);
      if (!cibles.length) {
        const n = String(args[0] || "").replace(/\D/g, "");
        if (!n) return "❌ Donne un numéro, ou mentionne / réponds à un membre.";
        cibles = [`${n}@s.whatsapp.net`];
      }

      try {
        await sock.groupParticipantsUpdate(jid, cibles, "add");
        return `✅ ${cibles.length} membre(s) ajouté(s) au groupe.`;
      } catch (e) {
        console.error("[add]", e.message);
        return traduireErreur(e);
      }
    } catch (e) {
      console.error("[add]", e.message);
      return "❌ Impossible d'ajouter ce membre, réessaie.";
    }
  },
};
