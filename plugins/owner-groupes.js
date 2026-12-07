// Commandes owner — groupes (partie 3).

const groupes = {
  name: "listgroups",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Lister les groupes où est le bot",
  run: async ({ sock }) => {
    try {
      const tous = Object.values(await sock.groupFetchAllParticipating() || {});
      if (!tous.length) return "Le bot n'est dans aucun groupe.";
      tous.sort((a, b) => String(a.subject || "").localeCompare(String(b.subject || "")));
      const lignes = [`👥 *Groupes (${tous.length})*`];
      for (const g of tous.slice(0, 60)) {
        lignes.push(
          `• ${g.subject || "sans nom"} — ${g.participants?.length ?? "?"} membres — ${g.id.split("@")[0]}`
        );
      }
      if (tous.length > 60) lignes.push(`… et ${tous.length - 60} autres.`);
      let sortie = lignes.join("\n");
      if (sortie.length > 6000) sortie = sortie.slice(0, 6000) + "\n…";
      return sortie;
    } catch (e) {
      console.error("[listgroups]", e.message);
      return `❌ Impossible de lister les groupes : ${e.message}`;
    }
  },
};

const join = {
  name: "join",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Rejoindre un groupe par son lien (.join <lien>)",
  run: async ({ sock, args }) => {
    const lien = args[0] || "";
    const code = (lien.match(/chat\.whatsapp\.com\/(?:invite\/)?([A-Za-z0-9_-]{6,})/) || [])[1];
    if (!code) return "Usage : .join https://chat.whatsapp.com/…";
    try {
      const gid = await sock.groupAcceptInvite(code);
      return `✅ Invitation acceptée${gid ? ` (${gid.split("@")[0]})` : ""}.`;
    } catch (e) {
      console.error("[join]", e.message);
      return `❌ Invitation refusée : ${e.message}`;
    }
  },
};

const leave = {
  name: "leave",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Quitter le groupe actuel",
  run: async ({ sock, jid, m }) => {
    if (!jid.endsWith("@g.us")) return "Commande à utiliser dans le groupe à quitter.";
    try {
      await sock.sendMessage(jid, { text: "👋 Je quitte le groupe." }, m ? { quoted: m } : undefined);
    } catch {}
    try {
      await sock.groupLeave(jid);
      // Message déjà envoyé ci-dessus : on ne renvoie rien (nous ne sommes
      // plus dans le groupe, la réponse échouerait).
    } catch (e) {
      console.error("[leave]", e.message);
      return `❌ Impossible de quitter : ${e.message}`;
    }
  },
};

export default [groupes, join, leave];
