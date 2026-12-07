// Profil de l'appelant : numéro, nom affiché, jid et groupe (best effort).
import { groupCtx } from "../lib/group.js";

export default {
  name: "profil",
  category: "Infos",
  desc: "Afficher ton profil (numéro, nom, groupe)",
  run: async ({ sock, jid, sender, m }) => {
    try {
      const num = String(sender || "").split("@")[0].split(":")[0] || "?";
      const nom = m?.pushName || "Inconnu";

      let groupe = "";
      try {
        const g = await groupCtx(sock, jid, sender);
        if (g.isGroup) groupe = g.meta?.subject || "?";
      } catch {}

      const lignes = [
        `👤 *Profil*`,
        `Nom : ${nom}`,
        `Numéro : +${num}`,
        `Jid : ${sender || "?"}`,
      ];
      if (groupe) lignes.push(`Groupe : ${groupe}`);
      return lignes.join("\n");
    } catch (e) {
      console.error("[profil]", e.message);
      return "❌ Impossible d'afficher le profil, réessaie.";
    }
  },
};
