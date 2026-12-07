// Avertissements : 3 warn puis expulsion automatique du membre.
import { groupCtx, getTargets } from "../lib/group.js";
import { lireReglage, ecrireReglage } from "../lib/reglages.js";

export default {
  name: "warn",
  category: "Groupe",
  desc: "Avertir un membre (3 avertissements puis expulsion) (.warn <mention> [raison])",
  run: async ({ sock, jid, args, sender, isAdmin, m, PREFIX = "." }) => {
    try {
      const g = await groupCtx(sock, jid, sender);
      if (!g.isGroup) return "❌ Commande réservée aux groupes.";
      if (!(isAdmin || g.isSenderAdmin)) return "❌ Réservé aux admins du groupe.";

      const cibles = getTargets(m);
      if (!cibles.length)
        return `❌ Mentionne un membre ou réponds à son message : ${PREFIX}warn <mention> [raison]`;

      const raison = args.filter((a) => !a.startsWith("@")).join(" ").trim();
      const cle = `warns:${jid}`;
      const warns = { ...(lireReglage(cle, {}) || {}) };
      const lignes = [];

      for (const cible of cibles) {
        const num = String(cible).split("@")[0].split(":")[0];
        const n = (Number(warns[num]) || 0) + 1;

        if (n < 3) {
          warns[num] = n;
          lignes.push(`⚠️ Avertissement ${n}/3 — @${num}${raison ? ` — ${raison}` : ""}`);
        } else if (!g.isBotAdmin) {
          // Compté quand même : le kick reste impossible tant que le bot n'est pas admin.
          warns[num] = 3;
          lignes.push(
            `⚠️ Avertissement 3/3 — @${num} : je ne suis pas admin, je ne peux pas l'expulser. Ajoute-moi admin pour que l'expulsion automatique fonctionne.`
          );
        } else {
          try {
            await sock.groupParticipantsUpdate(jid, [cible], "remove");
            delete warns[num];
            lignes.push(`⚠️ Avertissement 3/3 — @${num} expulsé(e) du groupe 🚪`);
          } catch (e) {
            console.error("[warn]", e.message);
            warns[num] = 3;
            lignes.push(`⚠️ Avertissement 3/3 — @${num} : expulsion impossible (groupe verrouillé ?).`);
          }
        }
      }

      ecrireReglage(cle, warns);
      return lignes.join("\n");
    } catch (e) {
      console.error("[warn]", e.message);
      return "❌ Impossible d'ajouter cet avertissement, réessaie.";
    }
  },
};
