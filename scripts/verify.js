// Vérification avant déploiement — sans aucune connexion réseau.
// Usage : npm run verify  (code de sortie 1 en cas d'échec)
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { builtinModules } from "module";
import { spawnSync } from "child_process";

const RACINE = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
let echecs = 0;

const ok = (t) => console.log(`✅ OK   ${t}`);
const ko = (t, d = "") => {
  echecs++;
  console.log(`❌ ÉCHEC ${t}${d ? ` — ${d}` : ""}`);
};
const verifier = (cond, t, d = "") => (cond ? ok(t) : ko(t, d));

// ---------- 1. Variables (config.env en secours, l'environnement prime) ----------
function lireEnv() {
  const env = {};
  const fichier = path.join(RACINE, "config.env");
  if (fs.existsSync(fichier)) {
    for (const ligne of fs.readFileSync(fichier, "utf8").split(/\r?\n/)) {
      const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(ligne);
      if (m) env[m[1]] = m[2].trim();
    }
  }
  for (const [k, v] of Object.entries(process.env)) if (v !== undefined && v !== "") env[k] = v;
  return env;
}

const pkg = JSON.parse(fs.readFileSync(path.join(RACINE, "package.json"), "utf8"));
const env = lireEnv();

// ---------- 2. Version de Node ----------
{
  const m = /(\d+)/.exec(pkg.engines?.node || "0");
  const min = m ? Number(m[1]) : 0;
  const actuel = Number(process.versions.node.split(".")[0]);
  verifier(
    actuel >= min,
    `Node ${process.versions.node} (>= ${min} exigé par package.json)`,
    `version trop ancienne : mets à jour Node`
  );
}

// ---------- 3. Chaque import/require du projet se résout ----------
{
  const dossiers = ["lib", "plugins", "scripts"];
  const fichiers = [path.join(RACINE, "index.js")];
  for (const d of dossiers) {
    const dir = path.join(RACINE, d);
    if (fs.existsSync(dir)) {
      for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".js"))) fichiers.push(path.join(dir, f));
    }
  }

  const specs = new Set();
  const motifs = [
    /from\s+["']([^"'.][^"']*)["']/g,
    /import\s*\(\s*["']([^"'.][^"']*)["']\s*\)/g,
    /import\s+["']([^"'.][^"']*)["']/g,
    /require\(\s*["']([^"'.][^"']*)["']\s*\)/g,
  ];
  for (const f of fichiers) {
    const src = fs.readFileSync(f, "utf8");
    for (const motif of motifs) {
      for (const m of src.matchAll(motif)) specs.add(m[1]);
    }
  }

  const racines = new Set();
  for (const s of specs) {
    if (s.startsWith("node:")) continue;
    const parts = s.split("/");
    racines.add(s.startsWith("@") ? `${parts[0]}/${parts[1]}` : parts[0]);
  }

  const declared = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  const builtins = new Set(builtinModules);
  for (const r of [...racines].sort()) {
    if (builtins.has(r)) continue;
    const presente = fs.existsSync(path.join(RACINE, "node_modules", r));
    const declaree = !!declared[r];
    verifier(
      presente && declaree,
      `Dépendance « ${r} »`,
      !presente ? "absente de node_modules (relance npm install)" : "absente de package.json dependencies"
    );
  }
}

// ---------- 4. Syntaxe de chaque fichier JS du projet ----------
{
  const cibles = [];
  for (const rel of ["index.js"]) cibles.push(path.join(RACINE, rel));
  for (const d of ["lib", "plugins", "scripts"]) {
    const dir = path.join(RACINE, d);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".js"))) cibles.push(path.join(dir, f));
  }
  for (const f of cibles) {
    const res = spawnSync(process.execPath, ["--check", f], { encoding: "utf8" });
    verifier(res.status === 0, `Syntaxe ${path.relative(RACINE, f)}`, (res.stderr || "").trim().split("\n")[0]);
  }
}

// ---------- 5. Variables de configuration ----------
{
  const mode = String(env.PAIRING_MODE || "libre").trim().toLowerCase();
  verifier(mode === "libre" || mode === "cle", `PAIRING_MODE = ${mode || "(défaut libre)"}`, "valeurs autorisées : libre ou cle");

  if (env.PORT !== undefined && env.PORT !== "") {
    const n = Number(env.PORT);
    verifier(Number.isFinite(n) && n > 0 && n < 65536, `PORT = ${env.PORT}`, "PORT doit être numérique (1-65535)");
  } else {
    ok("PORT non défini (3000 par défaut)");
  }

  for (const cle of ["MAX_SESSIONS", "PAIRING_MAX_PER_HOUR", "PAIRING_TTL_MINUTES"]) {
    if (env[cle] === undefined || env[cle] === "") {
      ok(`${cle} non défini (défaut appliqué)`);
      continue;
    }
    const n = Number(env[cle]);
    verifier(Number.isFinite(n) && n > 0, `${cle} = ${env[cle]}`, "valeur numérique attendue");
  }
}

// ---------- 6. Dossiers de données créables et inscriptibles ----------
{
  const aTester = ["data", "tmp", "session_verify"];
  for (const d of aTester) {
    const dir = path.join(RACINE, d);
    try {
      fs.mkdirSync(dir, { recursive: true });
      const f = path.join(dir, ".verify");
      fs.writeFileSync(f, "ok");
      fs.unlinkSync(f);
      ok(`Dossier ${d}/ créable et inscriptible`);
    } catch (e) {
      ko(`Dossier ${d}/ créable et inscriptible`, e.message);
    }
  }
  // Nettoyage : session_verify ne doit jamais rester sur le serveur.
  try {
    fs.rmSync(path.join(RACINE, "session_verify"), { recursive: true, force: true });
  } catch {}
}

// ---------- 7. Aucun chemin local ni d'hébergeur codé en dur ----------
{
  // Motifs assemblés par fragments : ce fichier ne se signale pas lui-même.
  const interdits = new RegExp(
    ["work" + "spaces", "code" + "spaces", "github" + ".dev", "/ho" + "me/"].join("|")
  );
  const trouvees = [];
  const cibles = [path.join(RACINE, "index.js")];
  for (const d of ["lib", "plugins", "scripts"]) {
    const dir = path.join(RACINE, d);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".js"))) cibles.push(path.join(dir, f));
  }
  for (const f of cibles) {
    const src = fs.readFileSync(f, "utf8");
    const lignes = src.split(/\r?\n/);
    lignes.forEach((l, i) => {
      if (interdits.test(l)) trouvees.push(`${path.relative(RACINE, f)}:${i + 1}`);
    });
  }
  verifier(
    trouvees.length === 0,
    "Aucun chemin local ni d'hébergeur en dur dans le code",
    trouvees.join(", ")
  );
}

// ---------- 8. Chaque plugin se charge sans erreur ----------
{
  const dir = path.join(RACINE, "plugins");
  const fichiers = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".js")).sort() : [];
  for (const f of fichiers) {
    try {
      const mod = await import(pathToFileURL(path.join(dir, f)).href);
      const candidats = Array.isArray(mod.default) ? mod.default : [mod.default];
      const valide = candidats.length > 0 && candidats.every((p) => p?.name && typeof p.run === "function");
      verifier(valide, `Plugin ${f}`, "export default avec name et run attendus");
    } catch (e) {
      ko(`Plugin ${f}`, e.message);
    }
  }
}

// ---------- 9. Saineté de package.json et suivi git ----------
{
  verifier(fs.existsSync(path.join(RACINE, pkg.main || "index.js")), `Fichier d'entrée « ${pkg.main} » présent`);
  verifier(!!pkg.scripts?.start, "Script npm « start » présent");
  verifier(!!pkg.scripts?.verify, "Script npm « verify » présent");

  const scripts = { ...(pkg.scripts || {}) };
  const interdits = Object.keys(scripts).filter((s) => /^(pre|post)install$/.test(s));
  verifier(interdits.length === 0, "Aucun script preinstall/postinstall", interdits.join(", "));

  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  const gitDeps = Object.entries(deps).filter(([, v]) => /github:|git\+|https?:\/\/.+\.git/.test(v));
  verifier(gitDeps.length === 0, "Aucune dépendance en URL git/github", gitDeps.map(([k]) => k).join(", "));

  const devDeps = Object.keys(pkg.devDependencies || {});
  verifier(devDeps.length === 0, "Aucune dépendance importante en devDependencies", devDeps.join(", "));

  const secret = /(^|\/)(config\.env|\.env|data\/pair\.key|data\/api\.key)$/;
  const sessions = /^session/;
  const git = spawnSync("git", ["ls-files"], { cwd: RACINE, encoding: "utf8" });
  if (git.status === 0) {
    const fichiers = git.stdout.split("\n").filter(Boolean);
    const secrets = fichiers.filter((f) => secret.test(f));
    const dossiers = fichiers.filter((f) => sessions.test(f));
    verifier(secrets.length === 0, "Aucun secret suivi par git", secrets.join(", "));
    verifier(dossiers.length === 0, "Aucun dossier de session suivi par git", dossiers.join(", "));
  } else {
    ok("Git absent : vérification des fichiers suivis ignorée");
  }
}

// ---------- Bilan ----------
console.log("");
if (echecs) {
  console.log(`❌ ${echecs} échec(s) — corrige avant de déployer.`);
  process.exit(1);
}
console.log("✅ Toutes les vérifications sont passées.");
