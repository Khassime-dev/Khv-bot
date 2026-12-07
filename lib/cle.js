import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const DOSSIER_DATA = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data");

export function obtenirCle() {
  if (process.env.PAIR_KEY) return process.env.PAIR_KEY;
  fs.mkdirSync(DOSSIER_DATA, { recursive: true });
  const f = path.join(DOSSIER_DATA, "pair.key");
  if (!fs.existsSync(f)) {
    fs.writeFileSync(f, crypto.randomBytes(6).toString("hex"));
  }
  return fs.readFileSync(f, "utf8").trim();
}
