import {
  lirePresence,
  ecrirePresence,
  demarrerPresence,
  arreterPresence,
  presenceEnCours,
} from "../lib/presence.js";

// .online / .offline / .presence — owner uniquement.
export default [
  {
    name: "online",
    category: "Owner",
    owner: true,
    aliases: ["enligne"],
    desc: "Mode « toujours en ligne » (.online)",
    run: async ({ sock }) => {
      try {
        ecrirePresence(true);
        const actif = demarrerPresence(sock);
        if (!actif) return "❌ Impossible d'activer le mode en ligne, réessaie.";
        return (
          "🟢 Mode *toujours en ligne* activé.\n" +
          "Presence envoyée tout de suite puis rafraîchie toutes les 60 s.\n" +
          "Réglage sauvegardé dans data/presence.json (survit au redémarrage).\n" +
          "Tape .offline pour arrêter."
        );
      } catch (e) {
        console.error("[presence]", e?.message || e);
        return "❌ Impossible d'activer le mode en ligne, réessaie.";
      }
    },
  },
  {
    name: "offline",
    category: "Owner",
    owner: true,
    aliases: ["horsligne"],
    desc: "Arrêter le mode « toujours en ligne » (.offline)",
    run: async ({ sock }) => {
      try {
        arreterPresence(sock);
        ecrirePresence(false);
        try {
          await sock.sendPresenceUpdate("unavailable");
        } catch (e) {
          console.error("[presence]", e?.message || e);
        }
        return "⚪ Mode *toujours en ligne* désactivé : plus de rafraîchissement, présence « indisponible » envoyée.";
      } catch (e) {
        console.error("[presence]", e?.message || e);
        return "❌ Impossible d'arrêter le mode en ligne, réessaie.";
      }
    },
  },
  {
    name: "presence",
    category: "Owner",
    owner: true,
    desc: "Afficher l'état du mode en ligne (.presence)",
    run: async ({ sock }) => {
      try {
        const etat = lirePresence();
        const enCours = presenceEnCours(sock);
        if (!etat.actif) return "⚪ Présence : hors ligne (réglage inactif).";
        return enCours
          ? "🟢 Présence : *toujours en ligne* — rafraîchie toutes les 60 s sur cette session."
          : "🟡 Présence : réglage actif, mais aucun intervalle sur cette session (retape .online).";
      } catch (e) {
        console.error("[presence]", e?.message || e);
        return "❌ Impossible de lire l'état de présence, réessaie.";
      }
    },
  },
];
