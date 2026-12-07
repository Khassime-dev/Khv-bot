// OCR : reconnaissance de texte sur image via le binaire local tesseract (langue fra).
import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import { fileURLToPath } from "url";
import { findMedia, download } from "../lib/media.js";

const TMP = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "tmp");
const DELAI_MS = 30000;

function lancerTesseract(entree, sortie) {
  return new Promise((resolve) => {
    let termine = false;
    const fin = (ok, erreur) => {
      if (termine) return;
      termine = true;
      resolve({ ok, erreur });
    };

    let proc;
    try {
      proc = spawn("tesseract", [entree, sortie, "fra"]);
    } catch (e) {
      return fin(false, e.message);
    }

    const chrono = setTimeout(() => {
      try {
        proc.kill("SIGKILL");
      } catch {}
      fin(false, "délai dépassé");
    }, DELAI_MS);
    chrono.unref?.();

    proc.on("error", (e) => {
      clearTimeout(chrono);
      fin(false, e.code === "ENOENT" ? "ENOENT" : e.message);
    });
    proc.on("close", (code) => {
      clearTimeout(chrono);
      fin(code === 0, code === 0 ? "" : `code ${code}`);
    });
  });
}

export default {
  name: "ocr",
  category: "Outils",
  desc: "Extraire le texte d'une image (.ocr en répondant à une image)",
  run: async ({ sock, m }) => {
    const found = findMedia(m, ["imageMessage"]);
    if (!found) return "Réponds à une image avec .ocr";

    let entree = null;
    let sortie = null;

    try {
      const buffer = await download(sock, found);
      fs.mkdirSync(TMP, { recursive: true });

      const ts = Date.now();
      entree = path.join(TMP, `ocr_${ts}.png`);
      sortie = path.join(TMP, `ocr_${ts}.txt`);
      fs.writeFileSync(entree, buffer);

      const res = await lancerTesseract(entree, sortie);
      if (!res.ok) {
        if (res.erreur === "ENOENT") {
          return "❌ OCR indisponible sur ce serveur (tesseract non installé).";
        }
        return "❌ Échec de l'analyse de l'image.";
      }

      let texte = "";
      try {
        texte = fs.readFileSync(sortie, "utf8").trim();
      } catch {}

      return texte ? `📄 Texte détecté :\n${texte.slice(0, 3000)}` : "Aucun texte détecté.";
    } catch (e) {
      console.error("[ocr]", e.message);
      return "❌ OCR indisponible sur ce serveur (tesseract non installé).";
    } finally {
      for (const f of [entree, sortie]) {
        if (f) {
          try {
            fs.unlinkSync(f);
          } catch {}
        }
      }
    }
  },
};
