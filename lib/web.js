import http from "http";
import crypto from "crypto";
import { gererApi } from "./api.js";


const PAGE = `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Khv-bot · Pairing</title>
<style>
body{font-family:system-ui,sans-serif;background:#0d1117;color:#e6edf3;margin:0;display:flex;min-height:100vh;align-items:center;justify-content:center}
main{width:90%;max-width:380px}
h1{font-size:1.4rem}
input,button{width:100%;box-sizing:border-box;padding:14px;margin:6px 0;border-radius:10px;border:1px solid #30363d;background:#161b22;color:inherit;font-size:1rem}
button{background:#238636;border:0;font-weight:600}
#code{font-size:2rem;letter-spacing:.2em;text-align:center;margin:16px 0;font-weight:700}
#msg{text-align:center;color:#8b949e}
</style></head><body><main>
<h1>🤖 Lier un numéro</h1>
<input id="numero" inputmode="numeric" placeholder="Numéro avec indicatif (ex : 221XXXXXXXXX)">
<input id="cle" type="password" placeholder="Clé secrète">
<button id="go">Obtenir le code</button>
<div id="code"></div><div id="msg"></div>
</main>
<script>
const $ = (i) => document.getElementById(i);
$("go").onclick = async () => {
  $("code").textContent = "";
  $("msg").textContent = "Patiente…";
  try {
    const r = await fetch("/pair", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ numero: $("numero").value, cle: $("cle").value }),
    });
    const d = await r.json();
    if (d.code) {
      $("code").textContent = d.code;
      $("msg").textContent = "WhatsApp > Appareils connectés > Connecter un appareil > Lier avec le numéro de téléphone, puis saisis ce code.";
    } else {
      $("msg").textContent = d.erreur || "Erreur.";
    }
  } catch (e) {
    $("msg").textContent = "Erreur réseau.";
  }
};
</script></body></html>`;

export function lancerWeb(lier) {
  const cle = process.env.PAIR_KEY;
  if (!cle) {
    console.log("Page de pairing désactivée : ajoute PAIR_KEY dans config.env");
    return;
  }
  const port = Number(process.env.PORT) || 3000;
  const hash = (s) => crypto.createHash("sha256").update(String(s ?? "")).digest();
  const essais = new Map();

  http
    .createServer(async (req, res) => {
      const json = (status, obj) => {
        res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(obj));
      };
      const url = req.url.split("?")[0];

      if (await gererApi(req, res, url, json)) return;


      if (req.method === "GET" && url === "/") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        return res.end(PAGE);
      }
      if (req.method === "GET" && url === "/healthz") return json(200, { ok: true });

      if (req.method === "POST" && url === "/pair") {
        const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
        const e = essais.get(ip);
        const actif = e && Date.now() < e.fin;
        if (actif && e.n >= 5) return json(429, { erreur: "Trop d'essais, réessaie dans 10 minutes." });

        let corps = "";
        for await (const c of req) {
          corps += c;
          if (corps.length > 2000) return json(413, { erreur: "Requête trop grande." });
        }
        let d;
        try {
          d = JSON.parse(corps);
        } catch {
          return json(400, { erreur: "Requête invalide." });
        }

        if (!crypto.timingSafeEqual(hash(d.cle), hash(cle))) {
          essais.set(ip, { n: (actif ? e.n : 0) + 1, fin: Date.now() + 10 * 60 * 1000 });
          return json(401, { erreur: "Clé incorrecte." });
        }

        const numero = String(d.numero || "").replace(/\D/g, "");
        if (numero.length < 8 || numero.length > 15) {
          return json(400, { erreur: "Numéro invalide (indicatif inclus, sans +)." });
        }

        try {
          const code = await lier(numero);
          return json(200, { code });
        } catch (err) {
          return json(500, { erreur: err.message });
        }
      }

      json(404, { erreur: "Introuvable." });
    })
    .listen(port, "0.0.0.0", () => console.log(`Page de pairing : port ${port}`));
}
