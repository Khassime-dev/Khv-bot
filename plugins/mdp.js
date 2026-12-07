// Générateur de mot de passe aléatoire (crypto.randomUUID-like, hors ligne).
import crypto from "crypto";

const MAJ = "ABCDEFGHIJKLMNPQRSTUVWXYZ"; // sans O
const MIN = "abcdefghijkmnopqrstuvwxyz"; // sans l
const CHIFFRES = "23456789"; // sans 0 ni 1
const SPECIALES = "!@#$%^&*-_=+?";
const TOUS = MAJ + MIN + CHIFFRES + SPECIALES;

const USAGE = "Usage : .mdp [longueur] (défaut 16, max 64)\nEx : .mdp 20";

export default {
  name: "mdp",
  category: "Outils",
  aliases: ["motdepasse", "password"],
  desc: "Générer un mot de passe aléatoire (.mdp [longueur])",
  run: async ({ args }) => {
    try {
      let longueur = 16;
      if (args.length) {
        if (!/^\d+$/.test(args[0])) return USAGE;
        longueur = Number(args[0]);
        if (longueur < 4) return "Longueur minimale : 4 caractères.";
        if (longueur > 64) return "Longueur maximale : 64 caractères.";
      }

      const caractères = [
        MAJ[crypto.randomInt(0, MAJ.length)],
        MIN[crypto.randomInt(0, MIN.length)],
        CHIFFRES[crypto.randomInt(0, CHIFFRES.length)],
        SPECIALES[crypto.randomInt(0, SPECIALES.length)],
      ];
      while (caractères.length < longueur) {
        caractères.push(TOUS[crypto.randomInt(0, TOUS.length)]);
      }
      // Mélange Fisher-Yates piloté par crypto.randomInt.
      for (let i = caractères.length - 1; i > 0; i--) {
        const j = crypto.randomInt(0, i + 1);
        [caractères[i], caractères[j]] = [caractères[j], caractères[i]];
      }

      const mdp = caractères.join("");
      return `🔐 Mot de passe (${longueur} car.) : ${mdp}`;
    } catch (e) {
      console.error("[mdp]", e.message);
      return "❌ Génération impossible, réessaie.";
    }
  },
};
