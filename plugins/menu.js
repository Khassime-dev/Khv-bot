const ORDRE = ["Général", "Groupe", "Fun", "Outils", "Média"];

const ICONES = {
  Général: "🏠",
  Groupe: "👥",
  Fun: "🎉",
  Outils: "🛠️",
  Média: "📷",
  Autres: "📦",
};

const canonique = (categorie) => {
  if (!categorie) return "Autres";
  const trouvee = ORDRE.find((o) => o.toLowerCase() === categorie.toLowerCase());
  return trouvee || categorie;
};

const rang = (categorie) => {
  if (categorie === "Autres") return 999;
  const i = ORDRE.findIndex((o) => o.toLowerCase() === categorie.toLowerCase());
  return i === -1 ? 100 : i;
};

export default {
  name: "menu",
  category: "Général",
  desc: "Afficher la liste des commandes",
  run: async ({ plugins, PREFIX }) => {
    const groupes = new Map();

    for (const p of plugins.values()) {
      const cat = canonique(p.category);
      if (!groupes.has(cat)) groupes.set(cat, []);
      groupes.get(cat).push(p);
    }

    const titres = [...groupes.keys()].sort(
      (a, b) => rang(a) - rang(b) || a.localeCompare(b)
    );

    const nom = process.env.BOT_NAME || "Khv-bot";

    let out =
      `╭─── *${nom}* ───╮\n` +
      `Préfixe : ${PREFIX}\n` +
      `Commandes : ${plugins.size}\n` +
      `╰────────────────╯`;

    for (const titre of titres) {
      const liste = groupes.get(titre).sort((a, b) => a.name.localeCompare(b.name));
      if (!liste.length) continue;

      const icone = ICONES[titre] || "📌";
      out += `\n\n*${icone} ${titre.toUpperCase()}*`;
      out +=
        "\n" +
        liste
          .map((p) => {
            const desc = p.desc || p.description;
            return `• ${PREFIX}${p.name}${desc ? ` : ${desc}` : ""}`;
          })
          .join("\n");
    }

    return out;
  },
};
