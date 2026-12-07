// Minuteur en mémoire par conversation : perdu au redémarrage du bot (voir desc).
const minuteurs = new Map(); // jid → timer

const USAGE =
  "Usage : .minuteur <délai> [message]\n" +
  "Délai : 45 (secondes), 10m, 2h, 1j\n" +
  "Ex : .minuteur 10m sortie du four";

export default {
  name: "minuteur",
  category: "Outils",
  aliases: ["timer"],
  desc: "Minuteur temporaire (.minuteur 10m message) — perdu si le bot redémarre",
  run: async ({ sock, jid, args }) => {
    try {
      const m = /^(\d{1,7})([smhd]?)$/i.exec(args[0] || "");
      if (!m) return USAGE;

      const val = Number(m[1]);
      const suffixe = (m[2] || "s").toLowerCase();
      if (!val) return USAGE;

      const ms =
        val * (suffixe === "d" ? 86400000 : suffixe === "h" ? 3600000 : suffixe === "m" ? 60000 : 1000);
      if (ms > 30 * 86400000) return "Délai maximum : 30 jours.";

      const message = args.slice(1).join(" ").trim();

      // Un seul minuteur par jid : le précédent est annulé.
      const ancien = minuteurs.get(jid);
      if (ancien) clearTimeout(ancien);

      const timer = setTimeout(async () => {
        minuteurs.delete(jid);
        try {
          await sock.sendMessage(jid, {
            text: "⏱️ Temps écoulé !" + (message ? `\n${message}` : ""),
          });
        } catch (e) {
          console.error("[minuteur]", e.message);
        }
      }, ms);
      timer.unref?.();
      minuteurs.set(jid, timer);

      return `⏱️ Minuteur lancé : ${args[0]}.`;
    } catch (e) {
      console.error("[minuteur]", e.message);
      return "❌ Impossible de lancer le minuteur.";
    }
  },
};
