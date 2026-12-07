// Commandes owner — gestion des utilisateurs (partie 3).
import { lireReglage, ecrireReglage } from "../lib/reglages.js";

const chiffres = (v) => String(v ?? "").replace(/\D/g, "");

// Cible : numéro dans les arguments, sinon l'expéditeur du message cité.
function cible(args, m) {
  const n = chiffres(args[0] || "");
  if (n.length >= 8) return n;
  const ctx = m?.message?.extendedTextMessage?.contextInfo;
  const cite = ctx?.participant || "";
  const p = chiffres(cite);
  return p.length >= 8 ? p : null;
}

function jidDe(n) {
  return `${n}@s.whatsapp.net`;
}

function listeBans() {
  const bans = lireReglage("bans", []);
  return Array.isArray(bans) ? bans : [];
}

const block = {
  name: "block",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Bloquer un numéro sur WhatsApp (.block <numéro> ou en réponse)",
  run: async ({ sock, args, m }) => {
    const n = cible(args, m);
    if (!n) return "Usage : .block <numéro> (ou réponds à un message)";
    try {
      await sock.updateBlockStatus(jidDe(n), "block");
      return `🚫 ${n} bloqué.`;
    } catch (e) {
      console.error("[block]", e.message);
      return `❌ Échec : ${e.message}`;
    }
  },
};

const unblock = {
  name: "unblock",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Débloquer un numéro (.unblock <numéro> ou en réponse)",
  run: async ({ sock, args, m }) => {
    const n = cible(args, m);
    if (!n) return "Usage : .unblock <numéro> (ou réponds à un message)";
    try {
      await sock.updateBlockStatus(jidDe(n), "unblock");
      return `✅ ${n} débloqué.`;
    } catch (e) {
      console.error("[unblock]", e.message);
      return `❌ Échec : ${e.message}`;
    }
  },
};

const ban = {
  name: "ban",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Bannir un utilisateur du bot (.ban <numéro> ou en réponse)",
  run: async ({ args, m }) => {
    try {
      const n = cible(args, m);
      if (!n) {
        const bans = listeBans();
        return bans.length
          ? `🔨 Utilisateurs bannis (${bans.length}) :\n${bans.join("\n")}\nUsage : .unban <numéro>`
          : "Aucun utilisateur banni.\nUsage : .ban <numéro> (ou réponds à un message)";
      }
      const bans = listeBans();
      if (bans.includes(n)) return `${n} est déjà banni.`;
      bans.push(n);
      ecrireReglage("bans", bans);
      return `🔨 ${n} banni du bot (n'envoie plus de commandes).\nPour annuler : .unban ${n}`;
    } catch (e) {
      console.error("[ban]", e.message);
      return "❌ Échec du ban.";
    }
  },
};

const unban = {
  name: "unban",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Réautoriser un utilisateur banni (.unban <numéro>)",
  run: async ({ args, m }) => {
    try {
      const n = cible(args, m);
      if (!n) return "Usage : .unban <numéro>";
      const bans = listeBans();
      if (!bans.includes(n)) return `${n} n'est pas banni.`;
      ecrireReglage(
        "bans",
        bans.filter((x) => x !== n)
      );
      return `✅ ${n} de nouveau autorisé.`;
    } catch (e) {
      console.error("[unban]", e.message);
      return "❌ Échec.";
    }
  },
};

const broadcast = {
  name: "broadcast",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Envoyer un message dans tous les groupes (.broadcast <texte>)",
  run: async ({ sock, args }) => {
    const texte = args.join(" ").trim();
    if (!texte) return "Usage : .broadcast <texte>";

    let groupes;
    try {
      groupes = Object.values(await sock.groupFetchAllParticipating() || {});
    } catch (e) {
      console.error("[broadcast]", e.message);
      return `❌ Liste des groupes impossible : ${e.message}`;
    }
    if (!groupes.length) return "Le bot n'est dans aucun groupe.";

    const cibles = groupes.slice(0, 200);
    // Envoi en arrière-plan : la commande répond tout de suite, pas de blocage.
    (async () => {
      let ok = 0;
      let ko = 0;
      for (const g of cibles) {
        try {
          await sock.sendMessage(g.id, { text: texte });
          ok++;
        } catch (e) {
          ko++;
          console.error("[broadcast]", g.id, e.message);
        }
        await new Promise((r) => setTimeout(r, 700));
      }
      console.log(`[broadcast] Terminé : ${ok} envoyé(s), ${ko} échec(s).`);
    })();

    return `📢 Broadcast lancé dans ${cibles.length} groupe(s)${
      groupes.length > cibles.length ? ` (limite 200 sur ${groupes.length})` : ""
    } — progression dans les logs.`;
  },
};

export default [block, unblock, ban, unban, broadcast];
