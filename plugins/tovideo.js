// Sticker ou image → vidéo MP4 de 5 secondes (conversion ffmpeg locale).
import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import { fileURLToPath } from "url";
import { findMedia, download } from "../lib/media.js";

const TMP = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "tmp");

// Lance ffmpeg (-y) et ne valide que code de sortie 0 ET fichier produit.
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
      if (code !== 0) console.error("[tovideo] ffmpeg :", err.split("\n").slice(-3).join(" | "));
      resolve(code === 0 && fs.existsSync(sortie));
    });
  });
}

// Un sticker WebP animé porte un bloc « ANIM » dans son en-tête (offset faible).
const estAnime = (buf) => buf.subarray(0, 256).includes("ANIM");

export default {
  name: "tovideo",
  category: "Média",
  desc: "Sticker ou image en vidéo de 5 secondes (.tovideo en réponse)",
  run: async ({ sock, jid, m }) => {
    const found = findMedia(m, ["imageMessage", "videoMessage", "stickerMessage"]);
    if (!found) return "Réponds à un sticker, une image ou une vidéo avec .tovideo";

    let entree = null;
    let sortie = null;
    try {
      const buffer = await download(sock, found);
      fs.mkdirSync(TMP, { recursive: true });
      const tag = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      const extIn =
        found.type === "stickerMessage" ? ".webp" : found.type === "videoMessage" ? ".mp4" : ".jpg";
      entree = path.join(TMP, `tovideo-${tag}${extIn}`);
      sortie = path.join(TMP, `tovideo-${tag}.mp4`);
      fs.writeFileSync(entree, buffer);

      let args;
      if (found.type === "stickerMessage" && estAnime(buffer)) {
        // Sticker animé : transcodage direct du flux.
        args = ["-i", entree, "-c:v", "libx264", "-pix_fmt", "yuv420p", sortie];
      } else if (found.type === "videoMessage") {
        // Vidéo : on garde les 5 premières secondes.
        args = [
          "-t", "5", "-i", entree,
          "-vf", "scale=720:-2,format=yuv420p",
          "-c:v", "libx264", "-movflags", "+faststart", sortie,
        ];
      } else {
        // Image (ou sticker statique) : boucle de 5 secondes.
        args = [
          "-loop", "1", "-framerate", "25", "-t", "5", "-i", entree,
          "-vf", "scale=720:-2,format=yuv420p",
          "-c:v", "libx264", "-movflags", "+faststart", sortie,
        ];
      }

      const ok = await ffmpeg(args, sortie);
      if (!ok) return "❌ Conversion impossible.";

      const out = fs.readFileSync(sortie);
      await sock.sendMessage(jid, { video: out, caption: "🎬 Vidéo (5 s)" }, { quoted: m });
    } catch (e) {
      console.error("[tovideo]", e.message);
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
