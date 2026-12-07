// Infos du dépôt : nom, version (package.json) et lien (git remote / REPO_URL).
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

export default {
  name: "repo",
  category: "Infos",
  desc: "Afficher les infos du dépôt (nom, version, lien)",
  run: async () => {
    try {
      let nom = "khv-bot";
      let version = "inconnue";
      try {
        const pkg = JSON.parse(fs.readFileSync(path.join(RACINE, "package.json"), "utf8"));
        nom = pkg.name || nom;
        version = pkg.version || version;
      } catch {}

      let lien = "";
      try {
        const cfg = fs.readFileSync(path.join(RACINE, ".git", "config"), "utf8");
        const m = cfg.match(/^\s*url\s*=\s*(.+)$/m);
        if (m) lien = m[1].trim().replace(/^git\+/, "").replace(/\.git$/, "");
      } catch {}
      if (!lien) lien = String(process.env.REPO_URL || "").trim();

      return (
        `📦 ${nom}\n` +
        `Version : ${version}\n` +
        `Lien : ${lien || "Lien non configuré"}`
      );
    } catch (e) {
      console.error("[repo]", e.message);
      return "❌ Impossible d'afficher les infos du dépôt, réessaie.";
    }
  },
};
