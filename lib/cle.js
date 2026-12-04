import fs from "fs";
import crypto from "crypto";

export function obtenirCle() {
  if (process.env.PAIR_KEY) return process.env.PAIR_KEY;
  fs.mkdirSync("data", { recursive: true });
  const f = "data/pair.key";
  if (!fs.existsSync(f)) {
    fs.writeFileSync(f, crypto.randomBytes(6).toString("hex"));
  }
  return fs.readFileSync(f, "utf8").trim();
}
