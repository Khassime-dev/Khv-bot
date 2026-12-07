// Flou gaussien sur image ou vidéo (ffmpeg, durée limitée à 30 s).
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
      if (code !== 0) console.error("[flou] ffmpeg :", err.split("\n").slice(-3).join(" | "));
      resolve(code === 0 && fs.existsSync(sortie));
    });
  });
}

export default {
  name: "flou",
  category: "Média",
  desc: "Ajoute un flou sur une image ou une vidéo (.flou en réponse)",
  run: async ({ sock, jid, m }) => {
    const found = findMedia(m, ["imageMessage", "videoMessage"]);
    if (!found) return "Réponds à une image ou une vidéo avec .flou";

    let entree = null;
    let sortie = null;
    try {
      const buffer = await download(sock, found);
      fs.mkdirSync(TMP, { recursive: true });
      const tag = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      const estVideo = found.type === "videoMessage";
      entree = path.join(TMP, `flou-${tag}${estVideo ? ".mp4" : ".jpg"}`);
      sortie = path.join(TMP, `flou-${tag}-out${estVideo ? ".mp4" : ".jpg"}`);
      fs.writeFileSync(entree, buffer);

      const ok = estVideo
        ? await ffmpeg(
            ["-t", "30", "-i", entree, "-vf", "gblur=sigma=12", "-c:v", "libx264",
             "-pix_fmt", "yuv420p", sortie],
            sortie,
            30000
          )
        : await ffmpeg(["-i", entree, "-vf", "boxblur=12:2", sortie], sortie);
      if (!ok) return "❌ Conversion impossible.";

      const out = fs.readFileSync(sortie);
      const contenu = estVideo
        ? { video: out, caption: "🌫️ Flou appliqué (30 s max)" }
        : { image: out, caption: "🌫️ Flou appliqué" };
      await sock.sendMessage(jid, contenu, { quoted: m });
    } catch (e) {
      console.error("[flou]", e.message);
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
