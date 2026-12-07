// Raccourcissement de liens via is.gd (API JSON, sans clé).
export default {
  name: "shorturl",
  category: "Outils",
  aliases: ["court", "raccourci"],
  desc: "Raccourcir un lien (.shorturl https://exemple.fr/page)",
  run: async ({ args }) => {
    const lien = args.join(" ").trim();
    if (!lien) return "Usage : .shorturl <lien>";

    try {
      const complet = /^https?:\/\//i.test(lien) ? lien : `https://${lien}`;
      const r = await fetch(
        `https://is.gd/create.php?format=json&url=${encodeURIComponent(complet)}`,
        { signal: AbortSignal.timeout(10000) }
      );
      if (!r.ok) return "🔗 Raccourcissement indisponible (réseau).";

      const j = await r.json();
      if (!j?.shorturl) return "🔗 Lien invalide ou service indisponible.";

      return `🔗 ${j.shorturl}`;
    } catch (e) {
      console.error("[shorturl]", e.message);
      return "🔗 Raccourcissement indisponible (réseau).";
    }
  },
};
