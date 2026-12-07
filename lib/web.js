import http from "http";
import crypto from "crypto";
import { gererApi } from "./api.js";

const CONSENTEMENT =
  "En liant ton numéro, tu autorises ce bot à répondre à tes messages. " +
  "Tu peux le déconnecter à tout moment depuis WhatsApp > Appareils connectés.";

function pageHtml(mode) {
  const champCle =
    mode === "cle"
      ? `<input id="cle" type="password" placeholder="Clé secrète">`
      : "";

  return `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Khv-bot · Pairing</title>
<style>
body{font-family:system-ui,sans-serif;background:#0d1117;color:#e6edf3;margin:0;display:flex;min-height:100vh;align-items:center;justify-content:center}
main{width:90%;max-width:380px}
h1{font-size:1.4rem}
input,button{width:100%;box-sizing:border-box;padding:14px;margin:6px 0;border-radius:10px;border:1px solid #30363d;background:#161b22;color:inherit;font-size:1rem}
button{background:#238636;border:0;font-weight:600;cursor:pointer}
#code{font-size:2rem;letter-spacing:.2em;text-align:center;margin:16px 0;font-weight:700}
#msg{text-align:center;color:#8b949e}
#consent{font-size:.85rem;color:#8b949e;margin-top:18px;line-height:1.5}
</style></head><body><main>
<h1>🤖 Lier un numéro</h1>
<input id="numero" inputmode="numeric" placeholder="Numéro avec indicatif (ex : 221XXXXXXXXX)">
${champCle}
<button id="go">Obtenir le code</button>
<div id="code"></div><div id="msg"></div>
<p id="consent">${CONSENTEMENT}</p>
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
      body: JSON.stringify({ numero: $("numero").value, cle: $("cle") ? $("cle").value : "" }),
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
}

// Nettoyage automatique des compteurs d'essais (purge toutes les minutes).
function purgerEssais(essais) {
  const limite = Date.now() - 60 * 60 * 1000;
  for (const [ip, horodatages] of essais) {
    const restants = horodatages.filter((t) => t > limite);
    if (restants.length) essais.set(ip, restants);
    else essais.delete(ip);
  }
}

export function lancerWeb(api) {
  const mode = String(process.env.PAIRING_MODE || "libre").trim().toLowerCase() === "cle" ? "cle" : "libre";
  // 0.0.0.0 : accessible depuis l'extérieur (panneau d'hébergeur, sous-domaine).
  // SERVER_PORT prime sur PORT, sinon 3000.
  const port = Number(process.env.SERVER_PORT || process.env.PORT) || 3000;
  const maxParHeure = Math.max(1, Number(process.env.PAIRING_MAX_PER_HOUR) || 5);
  const dryRun = process.env.DRY_RUN === "1";
  const essais = new Map();
  const html = pageHtml(mode);

  const hash = (s) => crypto.createHash("sha256").update(String(s ?? "")).digest();
  const purgeTimer = setInterval(() => purgerEssais(essais), 60 * 1000);
  purgeTimer.unref?.();

  const server = http.createServer(async (req, res) => {
    const json = (status, obj) => {
      res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(obj));
    };
    const url = (req.url || "/").split("?")[0];

    if (await gererApi(req, res, url, json)) return;

    if (req.method === "GET" && (url === "/health" || url === "/healthz")) {
      let sessions = 0;
      try {
        sessions = api?.listSessions?.()?.length || 0;
      } catch {}
      return json(200, { status: "ok", sessions, uptime: Math.floor(process.uptime()) });
    }

    if (req.method === "GET" && url === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(html);
    }

    if (req.method === "POST" && url === "/pair") {
      const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "")
        .split(",")[0]
        .trim();

      // Limite par IP (compteur en mémoire, purgé automatiquement).
      const horodatages = (essais.get(ip) || []).filter((t) => t > Date.now() - 60 * 60 * 1000);
      if (horodatages.length >= maxParHeure) {
        return json(429, {
          erreur: `Trop de tentatives depuis cette adresse (${maxParHeure} par heure maximum). Réessaie plus tard.`,
        });
      }
      horodatages.push(Date.now());
      essais.set(ip, horodatages);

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

      if (mode === "cle") {
        const cle = process.env.PAIR_KEY;
        if (!cle || !crypto.timingSafeEqual(hash(d.cle), hash(cle))) {
          return json(401, { erreur: "Clé incorrecte." });
        }
      }

      // Validation : chiffres uniquement (espaces, + et tirets retirés), indicatif pays, 8 à 15 chiffres.
      const numero = String(d.numero || "").replace(/[\s+\-]/g, "");
      if (!/^\d{8,15}$/.test(numero)) {
        return json(400, {
          erreur: "Numéro invalide : chiffres uniquement, indicatif pays compris, 8 à 15 chiffres (ex : 221771234567).",
        });
      }

      if (dryRun) {
        return json(503, { erreur: "Mode test actif (DRY_RUN=1) : liaison WhatsApp désactivée." });
      }

      try {
        const code = await api.startSession(numero);
        return json(200, { code });
      } catch (err) {
        return json(500, { erreur: err.message || "Erreur lors de la liaison." });
      }
    }

    json(404, { erreur: "Introuvable." });
  });

  server.on("error", (e) => {
    console.error("[web] Impossible de démarrer le serveur :", e.code === "EADDRINUSE" ? "port déjà occupé." : e.message);
    process.exit(1);
  });

  server.listen(port, "0.0.0.0");
  return server;
}
