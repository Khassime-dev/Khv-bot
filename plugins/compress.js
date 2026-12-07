// Recompression d'une image en JPEG (qualité 8) avec comparaison des tailles.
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
      if (code !== 0) console.error("[compress] ffmpeg :", err.split("\n").slice(-3).join(" | "));
      resolve(code === 0 && fs.existsSync(sortie));
    });
  });
}

const enKo = (n) => `${(n / 1024).toFixed(1)} Ko`;

export default {
  name: "compress",
  category: "Média",
  desc: "Recompresse une image en JPEG (.compress en réponse à une image)",
  run: async ({ sock, jid, m }) => {
    const found = findMedia(m, ["imageMessage"]);
    if (!found) return "Réponds à une image avec .compress";

    let entree = null;
    let sortie = null;
    try {
      const buffer = await download(sock, found);
      fs.mkdirSync(TMP, { recursive: true });
      const tag = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      entree = path.join(TMP, `compress-${tag}.jpg`);
      sortie = path.join(TMP, `compress-${tag}-out.jpg`);
      fs.writeFileSync(entree, buffer);

      const ok = await ffmpeg(["-i", entree, "-q:v", "8", sortie], sortie);
      if (!ok) return "❌ Conversion impossible.";

      const out = fs.readFileSync(sortie);
      const avant = buffer.length;
      const apres = out.length;
      const delta = apres <= avant ? ` (-${enKo(avant - apres)})` : ` (+${enKo(apres - avant)})`;
      await sock.sendMessage(
        jid,
        { image: out, caption: `🗜️ Taille : ${enKo(avant)} → ${enKo(apres)}${delta}` },
        { quoted: m }
      );
    } catch (e) {
      console.error("[compress]", e.message);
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
