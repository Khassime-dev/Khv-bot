// Commandes owner — réglages du bot (partie 3).
import { lireReglage, ecrireReglage } from "../lib/reglages.js";
import { findMedia, download } from "../lib/media.js";

const OUI = ["on", "1", "oui", "actif", "active", "activer"];
const NON = ["off", "0", "non", "inactif", "inactive", "desactiver", "désactiver"];

// Défaut aligné sur sessions.js (REACT_ON_COMMAND, activé par défaut).
const reactDefaut = () =>
  !["0", "false", "off", "non", "no"].includes(
    String(process.env.REACT_ON_COMMAND ?? "1").trim().toLowerCase()
  );

function basculer(cle, arg, defaut, nom) {
  const etat = String(arg || "").toLowerCase();
  if (!etat) {
    const actuel = !!lireReglage(cle, defaut);
    return `${actuel ? "activé ✅" : "désactivé ❌"}\nUsage : .${nom} on | off`;
  }
  if (OUI.includes(etat)) {
    ecrireReglage(cle, true);
    return `✅ ${nom} activé.`;
  }
  if (NON.includes(etat)) {
    ecrireReglage(cle, false);
    return `❌ ${nom} désactivé.`;
  }
  return `Usage : .${nom} on | off`;
}

const setprefix = {
  name: "setprefix",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Changer le préfixe des commandes (.setprefix <car>)",
  run: async ({ args, PREFIX }) => {
    try {
      const p = (args[0] || "").trim();
      if (!p) {
        return (
          `Préfixe actuel : « ${lireReglage("prefix", "") || PREFIX || "." } »\n` +
          `Usage : .setprefix <car> (ex : .setprefix !)`
        );
      }
      if (p.length > 3) return "Le préfixe fait au plus 3 caractères.";
      if (/\s/.test(p)) return "Le préfixe ne peut pas contenir d'espace.";
      if (/[a-z0-9]/i.test(p)) {
        return "Choisis un préfixe non alphabétique (ex : ! ? / #) pour éviter les faux déclenchements.";
      }
      ecrireReglage("prefix", p);
      return `✅ Préfixe changé : « ${p} »\nPour revenir : « ${p}setprefix . »`;
    } catch (e) {
      console.error("[setprefix]", e.message);
      return "❌ Impossible de changer le préfixe.";
    }
  },
};

const mode = {
  name: "mode",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Mode public ou privé (.mode public | prive)",
  run: async ({ args }) => {
    try {
      const etat = (args[0] || "").toLowerCase();
      if (!etat || etat === "etat" || etat === "état") {
        const actuel = lireReglage("mode", "public");
        return (
          `Mode actuel : ${actuel === "prive" ? "privé 🔒" : "public 🌍"}\n` +
          `Usage : .mode public | prive\n` +
          `En privé, seules tes commandes (owner) sont exécutées.`
        );
      }
      if (["public", "publique"].includes(etat)) {
        ecrireReglage("mode", "public");
        return "✅ Mode public : tout le monde peut utiliser les commandes.";
      }
      if (["prive", "privé", "privee", "privée"].includes(etat)) {
        ecrireReglage("mode", "prive");
        return "✅ Mode privé : seules les commandes de l'owner sont exécutées.";
      }
      return "Usage : .mode public | prive";
    } catch (e) {
      console.error("[mode]", e.message);
      return "❌ Impossible de changer le mode.";
    }
  },
};

const setname = {
  name: "setname",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Changer le nom affiché du bot (.setname <nom>)",
  run: async ({ sock, args }) => {
    const nom = args.join(" ").trim();
    if (!nom) return "Usage : .setname <nom>";
    if (nom.length > 25) return "Nom trop long (25 caractères max).";
    try {
      await sock.updateProfileName(nom);
      return `✅ Nom du bot : ${nom}`;
    } catch (e) {
      console.error("[setname]", e.message);
      return `❌ Échec : ${e.message}`;
    }
  },
};

const setbio = {
  name: "setbio",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Changer la bio du bot (.setbio <texte>)",
  run: async ({ sock, args }) => {
    const bio = args.join(" ").trim();
    if (!bio) return "Usage : .setbio <texte>";
    if (bio.length > 139) return "Bio trop longue (139 caractères max).";
    try {
      await sock.updateProfileStatus(bio);
      return `✅ Bio : ${bio}`;
    } catch (e) {
      console.error("[setbio]", e.message);
      return `❌ Échec : ${e.message}`;
    }
  },
};

const setpp = {
  name: "setpp",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Changer la photo de profil (réponds à une image)",
  run: async ({ sock, m }) => {
    const found = findMedia(m, ["imageMessage"]);
    if (!found) return "Réponds à une image avec .setpp";
    try {
      const buffer = await download(sock, found);
      await sock.updateProfilePicture(sock.user.id, buffer);
      return "✅ Photo de profil mise à jour.";
    } catch (e) {
      console.error("[setpp]", e.message);
      return `❌ Échec : ${e.message}`;
    }
  },
};

const autoreact = {
  name: "autoreact",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Réaction 👍 automatique sur les commandes (.autoreact on/off)",
  run: async ({ args }) => {
    try {
      return basculer("autoreact", args[0], reactDefaut(), "autoreact");
    } catch (e) {
      console.error("[autoreact]", e.message);
      return "❌ Réglage impossible.";
    }
  },
};

const autoread = {
  name: "autoread",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Marquer les messages reçus comme lus (.autoread on/off)",
  run: async ({ args }) => {
    try {
      return basculer("autoread", args[0], false, "autoread");
    } catch (e) {
      console.error("[autoread]", e.message);
      return "❌ Réglage impossible.";
    }
  },
};

const anticall = {
  name: "anticall",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Rejeter automatiquement les appels entrants (.anticall on/off)",
  run: async ({ args }) => {
    try {
      return (
        basculer("anticall", args[0], false, "anticall") +
        (args[0] ? "" : "\nQuand c'est activé, les appels sont rejetés et tu es prévenu ici.")
      );
    } catch (e) {
      console.error("[anticall]", e.message);
      return "❌ Réglage impossible.";
    }
  },
};

export default [setprefix, mode, setname, setbio, setpp, autoreact, autoread, anticall];
