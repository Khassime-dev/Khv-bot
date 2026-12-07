// Vidéo ou audio en réponse → fichier MP3 (conversion ffmpeg locale).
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
      if (code !== 0) console.error("[tomp3] ffmpeg :", err.split("\n").slice(-3).join(" | "));
      resolve(code === 0 && fs.existsSync(sortie));
    });
  });
}

export default {
  name: "tomp3",
  category: "Média",
  desc: "Vidéo ou audio en MP3 (.tomp3 en réponse)",
  run: async ({ sock, jid, m }) => {
    const found = findMedia(m, ["videoMessage", "audioMessage"]);
    if (!found) return "Réponds à une vidéo ou un audio avec .tomp3";

    let entree = null;
    let sortie = null;
    try {
      const buffer = await download(sock, found);
      fs.mkdirSync(TMP, { recursive: true });
      const tag = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      entree = path.join(TMP, `tomp3-${tag}${found.type === "videoMessage" ? ".mp4" : ".ogg"}`);
      sortie = path.join(TMP, `tomp3-${tag}.mp3`);
      fs.writeFileSync(entree, buffer);

      const ok = await ffmpeg(
        ["-i", entree, "-vn", "-acodec", "libmp3lame", "-q:a", "4", sortie],
        sortie
      );
      if (!ok) return "❌ Conversion impossible.";

      const out = fs.readFileSync(sortie);
      await sock.sendMessage(jid, { audio: out, mimetype: "audio/mpeg" }, { quoted: m });
    } catch (e) {
      console.error("[tomp3]", e.message);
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
