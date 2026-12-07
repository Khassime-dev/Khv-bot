// Commandes owner — système (partie 3).
import { spawn } from "child_process";
import { statsMessages } from "../lib/stats.js";
import { lireJournal } from "../lib/journal.js";

function formatUptime(sec) {
  const total = Math.max(0, Math.floor(Number(sec) || 0));
  const j = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${j}j ${h}h ${m}m ${s}s`;
}

// Exécute une commande shell avec délai max (pas de shell : argv direct).
function executer(cmd, args, delaiMs) {
  return new Promise((resolve, reject) => {
    let p;
    try {
      p = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    } catch (e) {
      return reject(e);
    }
    let out = "";
    let err = "";
    const timer = setTimeout(() => {
      try {
        p.kill("SIGKILL");
      } catch {}
      reject(new Error("Délai dépassé."));
    }, delaiMs);
    p.stdout?.on("data", (d) => {
      out += d;
      if (out.length > 8000) out = out.slice(-8000);
    });
    p.stderr?.on("data", (d) => {
      err += d;
      if (err.length > 8000) err = err.slice(-8000);
    });
    p.on("error", (e) => {
      clearTimeout(timer);
      reject(e);
    });
    p.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code, out, err });
    });
  });
}

const restart = {
  name: "restart",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Redémarrer le bot",
  run: async ({ sock, jid, m }) => {
    try {
      await sock.sendMessage(jid, { text: "♻️ Redémarrage en cours…" }, m ? { quoted: m } : undefined);
    } catch (e) {
      console.error("[restart]", e.message);
    }
    setTimeout(() => process.exit(0), 800);
    // Pas de retour : le message ci-dessus est déjà envoyé.
  },
};

const shutdown = {
  name: "shutdown",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Arrêter le bot",
  run: async ({ sock, jid, m }) => {
    try {
      await sock.sendMessage(
        jid,
        {
          text:
            "⏻ Arrêt du bot demandé…\n" +
            "Si ton hébergeur ne relance pas automatiquement, relance avec npm start.",
        },
        m ? { quoted: m } : undefined
      );
    } catch (e) {
      console.error("[shutdown]", e.message);
    }
    setTimeout(() => process.exit(0), 800);
  },
};

const update = {
  name: "update",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Mettre le bot à jour (git pull)",
  run: async ({ sock, jid, m }) => {
    try {
      await sock.sendMessage(jid, { text: "⏳ git pull en cours…" }, m ? { quoted: m } : undefined);
    } catch {}

    try {
      const r = await executer("git", ["pull", "--ff-only"], 60000);
      const sortie = `${r.out}${r.err}`.trim().slice(-1500) || "(aucune sortie)";
      if (r.code !== 0) {
        return `❌ git pull a échoué (code ${r.code}) :\n${sortie}`;
      }
      return `✅ Mise à jour appliquée :\n${sortie}\n\nTape .restart pour redémarrer.`;
    } catch (e) {
      console.error("[update]", e.message);
      return `❌ Échec de la mise à jour : ${e.message}`;
    }
  },
};

const stats = {
  name: "stats",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Statistiques du bot (RAM, uptime, plugins, messages)",
  run: async ({ plugins }) => {
    try {
      const ram = process.memoryUsage();
      return [
        "📊 *Statistiques du bot*",
        `🧠 RAM : ${(ram.rss / 1048576).toFixed(0)} Mo (heap ${(ram.heapUsed / 1048576).toFixed(0)} Mo)`,
        `⏱️ Uptime : ${formatUptime(process.uptime())}`,
        `🧩 Plugins actifs : ${plugins?.size ?? "?"}`,
        `💬 Messages traités : ${statsMessages()}`,
        `📦 Node : ${process.version}`,
        `🆔 PID : ${process.pid}`,
      ].join("\n");
    } catch (e) {
      console.error("[stats]", e.message);
      return "❌ Stats indisponibles.";
    }
  },
};

const evalCmd = {
  name: "eval",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Exécuter du code (désactivé par défaut : ENABLE_EVAL=1)",
  run: async ({ args }) => {
    const actif = ["1", "true", "on", "oui"].includes(
      String(process.env.ENABLE_EVAL || "").trim().toLowerCase()
    );
    if (!actif) {
      return "🧪 Éval désactivé par défaut.\nAjoute ENABLE_EVAL=1 dans config.env pour l'activer (à éviter en production).";
    }
    const code = args.join(" ").trim();
    if (!code) return "Usage : .eval <code>";
    if (code.length > 500) return "Code trop long (500 caractères max).";
    try {
      const r = await eval(code);
      let sortie;
      try {
        sortie = typeof r === "string" ? r : JSON.stringify(r, null, 2) ?? String(r);
      } catch {
        sortie = String(r);
      }
      if (sortie.length > 1500) sortie = sortie.slice(0, 1500) + "…";
      return `🧪 ${sortie}`;
    } catch (e) {
      console.error("[eval]", e.message);
      return `🧪 Erreur : ${e.message}`;
    }
  },
};

const logs = {
  name: "logs",
  category: "Owner",
  owner: true,
  admin: true,
  desc: "Dernières lignes de log (.logs [n])",
  run: async ({ args }) => {
    try {
      const n = parseInt(args[0], 10) || 20;
      const lignes = lireJournal(n);
      if (!lignes.length) return "📋 Aucun log pour l'instant.";
      let sortie = `📋 Dernières lignes (${lignes.length}) :\n\n${lignes.join("\n")}`;
      if (sortie.length > 6000) sortie = sortie.slice(0, 6000) + "\n…";
      return sortie;
    } catch (e) {
      console.error("[logs]", e.message);
      return "❌ Logs indisponibles.";
    }
  },
};

export default [restart, shutdown, update, stats, evalCmd, logs];
