// Antibot : liste MANUELLE de numéros à écarter (aucune détection automatique).
import { groupCtx } from "../lib/group.js";
import { lireReglage, ecrireReglage } from "../lib/reglages.js";

// Configuration du groupe : { on: bool, nums: [numéros nettoyés] }.
function charger(jid) {
  const cfg = lireReglage(`antibot:${jid}`, null);
  if (!cfg || typeof cfg !== "object") return { on: false, nums: [] };
  return { on: !!cfg.on, nums: Array.isArray(cfg.nums) ? [...cfg.nums] : [] };
}

export default {
  name: "antibot",
  category: "Groupe",
  desc: "Expulser les bots d'une liste de numéros gérée à la main (.antibot on/off/add/remove/list)",
  run: async ({ sock, jid, args, sender, isAdmin, PREFIX = "." }) => {
    try {
      const g = await groupCtx(sock, jid, sender);
      if (!g.isGroup) return "❌ Commande réservée aux groupes.";
      if (!(isAdmin || g.isSenderAdmin)) return "❌ Réservé aux admins du groupe.";

      const cfg = charger(jid);
      const cle = `antibot:${jid}`;
      const sous = String(args[0] || "").toLowerCase();

      if (!sous) {
        return (
          `🤖 Antibot : ${cfg.on ? "activé ✅" : "désactivé ❌"} (${cfg.nums.length} numéro(s) dans la liste)\n\n` +
          `Usage :\n` +
          `${PREFIX}antibot on — activer\n` +
          `${PREFIX}antibot off — désactiver\n` +
          `${PREFIX}antibot add <numéro> — écarter un numéro\n` +
          `${PREFIX}antibot remove <numéro> — retirer un numéro\n` +
          `${PREFIX}antibot list — voir la liste`
        );
      }

      if (sous === "on") {
        cfg.on = true;
        ecrireReglage(cle, cfg);
        return "✅ Antibot activé : les membres de la liste seront expulsés.";
      }
      if (sous === "off") {
        cfg.on = false;
        ecrireReglage(cle, cfg);
        return "❌ Antibot désactivé.";
      }
      if (sous === "list") {
        const liste = cfg.nums.length
          ? cfg.nums.map((n) => `• +${n}`).join("\n")
          : "Aucun numéro dans la liste.";
        return `🤖 Numéros écartés (${cfg.nums.length}) :\n${liste}`;
      }
      if (sous === "add" || sous === "remove") {
        const n = String(args[1] || "").replace(/\D/g, "");
        if (!n) return `❌ Donne un numéro : ${PREFIX}antibot ${sous} <numéro>`;
        if (sous === "add") {
          if (n.length < 8) return "❌ Le numéro doit contenir au moins 8 chiffres.";
          if (cfg.nums.includes(n)) return `ℹ️ ${n} est déjà dans la liste.`;
          cfg.nums.push(n);
          ecrireReglage(cle, cfg);
          return `✅ ${n} ajouté à la liste des numéros écartés.`;
        }
        if (!cfg.nums.includes(n)) return `ℹ️ ${n} n'est pas dans la liste.`;
        cfg.nums = cfg.nums.filter((x) => x !== n);
        ecrireReglage(cle, cfg);
        return `✅ ${n} retiré de la liste.`;
      }

      return `Usage : ${PREFIX}antibot on | off | add <numéro> | remove <numéro> | list`;
    } catch (e) {
      console.error("[antibot]", e.message);
      return "❌ Impossible de changer ce réglage, réessaie.";
    }
  },
};
