// Recadrage centré d'une image (.recadrer <largeur> <hauteur>).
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
      if (code !== 0) console.error("[recadrer] ffmpeg :", err.split("\n").slice(-3).join(" | "));
      resolve(code === 0 && fs.existsSync(sortie));
    });
  });
}

// Dimensions réelles de l'image via ffprobe (null si indisponible).
function dimensions(fichier) {
  return new Promise((resolve) => {
    let p;
    try {
      p = spawn(
        "ffprobe",
        [
          "-v", "error",
          "-select_streams", "v:0",
          "-show_entries", "stream=width,height",
          "-of", "csv=p=0",
          fichier,
        ],
        { stdio: ["ignore", "pipe", "ignore"] }
      );
    } catch {
      return resolve(null);
    }
    let out = "";
    const minuteur = setTimeout(() => {
      try {
        p.kill("SIGKILL");
      } catch {}
      resolve(null);
    }, 10000);
    p.stdout.on("data", (d) => {
      out += d;
    });
    p.on("error", () => {
      clearTimeout(minuteur);
      resolve(null);
    });
    p.on("close", (code) => {
      clearTimeout(minuteur);
      const r = /(\d+)\s*,\s*(\d+)/.exec(out);
      resolve(code === 0 && r ? { w: Number(r[1]), h: Number(r[2]) } : null);
    });
  });
}

export default {
  name: "recadrer",
  category: "Média",
  desc: "Recadre une image au centre (.recadrer <largeur> <hauteur>)",
  run: async ({ sock, jid, args, m }) => {
    const largeur = parseInt(args[0], 10);
    const hauteur = parseInt(args[1], 10);
    if (!Number.isFinite(largeur) || !Number.isFinite(hauteur) || largeur <= 0 || hauteur <= 0) {
      return "Usage : .recadrer <largeur> <hauteur> — ex : .recadrer 800 600";
    }

    const found = findMedia(m, ["imageMessage"]);
    if (!found) return "Réponds à une image avec .recadrer <largeur> <hauteur>";

    let entree = null;
    let sortie = null;
    try {
      const buffer = await download(sock, found);
      fs.mkdirSync(TMP, { recursive: true });
      const tag = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      entree = path.join(TMP, `recadrer-${tag}.jpg`);
      sortie = path.join(TMP, `recadrer-${tag}-out.jpg`);
      fs.writeFileSync(entree, buffer);

      // Clamp : jamais de crop plus grand que l'image d'origine.
      let w = largeur;
      let h = hauteur;
      let note = "";
      const dims = await dimensions(entree);
      if (dims) {
        const cw = Math.min(largeur, dims.w);
        const ch = Math.min(hauteur, dims.h);
        if (cw !== largeur || ch !== hauteur) {
          w = cw;
          h = ch;
          note = `\n⚠️ Dimensions réduites à ${w}×${h} (taille max de l'image).`;
        }
      }

      const vf = `crop=${w}:${h}:(iw-${w})/2:(ih-${h})/2`;
      const ok = await ffmpeg(["-i", entree, "-vf", vf, sortie], sortie);
      if (!ok) return "❌ Conversion impossible.";

      const out = fs.readFileSync(sortie);
      await sock.sendMessage(
        jid,
        { image: out, caption: `✂️ Recadré en ${w}×${h}${note}` },
        { quoted: m }
      );
    } catch (e) {
      console.error("[recadrer]", e.message);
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
