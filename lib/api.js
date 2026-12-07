import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const DOSSIER_DATA = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data");

let sock = null;
let cle = null;

export const setSock = (s) => { sock = s; };

export function cleApi() {
  if (cle) return cle;
  if (process.env.API_KEY) return (cle = process.env.API_KEY);
  fs.mkdirSync(DOSSIER_DATA, { recursive: true });
  const f = path.join(DOSSIER_DATA, "api.key");
  if (!fs.existsSync(f)) {
    fs.writeFileSync(f, crypto.randomBytes(16).toString("hex"));
  }
  return (cle = fs.readFileSync(f, "utf8").trim());
}

const h = (s) => crypto.createHash("sha256").update(s).digest();

export async function gererApi(req, res, url, json) {
  if (!url.startsWith("/api/")) return false;

  const recu = String(req.headers["x-api-key"] || "");
  if (!crypto.timingSafeEqual(h(recu), h(cleApi()))) {
    json(401, { erreur: "Clé API incorrecte." });
    return true;
  }

  if (req.method === "GET" && url === "/api/statut") {
    json(200, { connecte: !!sock });
    return true;
  }

  if (req.method === "POST" && url === "/api/send") {
    if (!sock) {
      json(503, { erreur: "Bot non connecté." });
      return true;
    }
    let corps = "";
    for await (const c of req) {
      corps += c;
      if (corps.length > 5000) {
        json(413, { erreur: "Trop long." });
        return true;
      }
    }
    let d;
    try {
      d = JSON.parse(corps);
    } catch {
      json(400, { erreur: "Requête invalide." });
      return true;
    }
    const numero = String(d.numero || "").replace(/\D/g, "");
    const texte = String(d.texte || "").slice(0, 4000);
    if (numero.length < 8 || numero.length > 15 || !texte) {
      json(400, { erreur: "Numéro ou texte invalide." });
      return true;
    }
    try {
      await sock.sendMessage(numero + "@s.whatsapp.net", { text: texte });
      json(200, { ok: true });
    } catch (e) {
      json(500, { erreur: e.message });
    }
    return true;
  }

  json(404, { erreur: "Introuvable." });
  return true;
}
