// Miroir horizontal d'une image (filtre ffmpeg hflip).
import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import { fileURLToPath } from "url";
import { findMedia, download } from "../lib/media.js";

const TMP = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "tmp");

function ffmpeg(args, sortie, timeoutMs = 60000) {
  return new Promise((resolve) => {
    let p;
    try {
      p = spawn("ffmpeg", ["-y", ...args], { stdio: ["ignore", "ignore", "pipe"] });
    } catch {
      return resolve(false);
    }
    let err = "";
    const minuteur = setTimeout(() => {
      try {
        p.kill("SIGKILL");
      } catch {}
    }, timeoutMs);
    p.stderr.on("data", (d) => {
      err = (err + d).slice(-4000);
    });
    p.on("error", () => {
      clearTimeout(minuteur);
      resolve(false);
    });
    p.on("close", (code) => {
      clearTimeout(minuteur);
      if (code !== 0) console.error("[miroir] ffmpeg :", err.split("\n").slice(-3).join(" | "));
      resolve(code === 0 && fs.existsSync(sortie));
    });
  });
}

export default {
  name: "miroir",
  category: "Média",
  desc: "Retourne une image en miroir (.miroir en réponse à une image)",
  run: async ({ sock, jid, m }) => {
    const found = findMedia(m, ["imageMessage"]);
    if (!found) return "Réponds à une image avec .miroir";

    let entree = null;
    let sortie = null;
    try {
      const buffer = await download(sock, found);
      fs.mkdirSync(TMP, { recursive: true });
      const tag = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      entree = path.join(TMP, `miroir-${tag}.jpg`);
      sortie = path.join(TMP, `miroir-${tag}-out.jpg`);
      fs.writeFileSync(entree, buffer);

      const ok = await ffmpeg(["-i", entree, "-vf", "hflip", sortie], sortie);
      if (!ok) return "❌ Conversion impossible.";

      const out = fs.readFileSync(sortie);
      await sock.sendMessage(jid, { image: out, caption: "🪞 Miroir" }, { quoted: m });
    } catch (e) {
      console.error("[miroir]", e.message);
      return "❌ Conversion impossible.";
    } finally {
      for (const f of [entree, sortie]) {
        if (f) {
          try {
            fs.rmSync(f, { force: true });
          } catch {}
        }
      }
    }
  },
};
