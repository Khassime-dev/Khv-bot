// Téléchargeurs communs (TikTok / Instagram / Snapchat).
// Méthode : yt-dlp s'il est installé (détecté avec `yt-dlp --version`),
// sinon API publique sans clé, avec fallback. Timeout global de 30 s,
// limite de 50 Mo, validation des URLs et nettoyage de tmp/.
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOSSIER_TMP = path.join(RACINE, "tmp");

export const LIMITE_MO = 50;
const LIMITE_OCTETS = LIMITE_MO * 1024 * 1024;
const DELAI_TOTAL_MS = 30000; // 30 s pour toute la commande
const DELAI_YTDLP_MS = 8000; // détection de yt-dlp
const MAX_IMAGES = 10;

// Validation : une regex par plateforme, tout le reste est refusé.
const REGEXES = {
  tiktok: /^https?:\/\/(?:www\.|vm\.|vt\.|m\.)?tiktok\.com\/.+/i,
  instagram: /^https?:\/\/(?:www\.)?(?:instagram\.com|instagr\.am)\/.+/i,
  snapchat: /^https?:\/\/(?:www\.)?(?:snapchat\.com|snap\.com)\/.+/i,
};

// APIs publiques sans clé, dans l'ordre de tentative (fallback).
const APIS = {
  tiktok: [
    (l) => `https://tikwm.com/api/?url=${encodeURIComponent(l)}`,
    (l) => `https://www.tikwm.com/api/?url=${encodeURIComponent(l)}`,
  ],
  instagram: [
    (l) => `https://api.snapinsta.app/api/v1/download?url=${encodeURIComponent(l)}`,
    (l) => `https://api.igdownloader.app/api/v1/instagram?url=${encodeURIComponent(l)}`,
  ],
  snapchat: [], // aucune API publique fiable : yt-dlp obligatoire
};

const EN_TETES = {
  "user-agent":
    "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36",
  accept: "application/json, text/plain, */*",
};

export function detecterPlateforme(url) {
  const u = String(url || "").trim();
  for (const [plateforme, re] of Object.entries(REGEXES)) {
    if (re.test(u)) return plateforme;
  }
  return null;
}

export function validerUrl(url, plateforme = null) {
  const u = String(url || "").trim();
  if (!u) throw new Error("Aucun lien fourni. Usage : .tiktok <lien>");
  if (!/^https?:\/\//i.test(u)) throw new Error("Lien invalide : il doit commencer par https://");
  if (plateforme && !REGEXES[plateforme].test(u)) {
    throw new Error(`Ce n'est pas un lien ${plateforme}.`);
  }
  if (!plateforme && !detecterPlateforme(u)) {
    throw new Error("Plateforme non prise en charge : TikTok, Instagram ou Snapchat.");
  }
  return u;
}

function erreurTaille(buf) {
  const mo = (buf.length / (1024 * 1024)).toFixed(1);
  const e = new Error(`Fichier trop volumineux (${mo} Mo, limite ${LIMITE_MO} Mo).`);
  e.code = "TAILLE";
  return e;
}

function verifierTaille(buf) {
  if (!buf?.length) throw new Error("Fichier vide reçu.");
  if (buf.length > LIMITE_OCTETS) throw erreurTaille(buf);
  return buf;
}

// ---------- yt-dlp ----------
let ytdlpTeste = null; // null = pas encore testé

export function ytDlpDispo() {
  if (ytdlpTeste !== null) return Promise.resolve(ytdlpTeste);
  return new Promise((resolve) => {
    let p;
    try {
      p = spawn("yt-dlp", ["--version"], { stdio: ["ignore", "pipe", "pipe"] });
    } catch {
      ytdlpTeste = false;
      return resolve(false);
    }
    const timer = setTimeout(() => {
      try {
        p.kill("SIGKILL");
      } catch {}
      ytdlpTeste = false;
      resolve(false);
    }, DELAI_YTDLP_MS);
    p.on("error", () => {
      clearTimeout(timer);
      ytdlpTeste = false;
      resolve(false);
    });
    p.on("close", (code) => {
      clearTimeout(timer);
      ytdlpTeste = code === 0;
      resolve(ytdlpTeste);
    });
  });
}

// Exécute une commande avec délai maximum ; rejette avec un message lisible.
function executer(cmd, args, delaiMs) {
  return new Promise((resolve, reject) => {
    let p;
    try {
      p = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    } catch (e) {
      return reject(e);
    }
    let sortie = "";
    let err = "";
    const timer = setTimeout(() => {
      try {
        p.kill("SIGKILL");
      } catch {}
      reject(new Error("Délai dépassé (30 s maximum)."));
    }, Math.max(1000, delaiMs));
    p.stdout?.on("data", (d) => {
      sortie += d;
      if (sortie.length > 100000) sortie = sortie.slice(-100000);
    });
    p.stderr?.on("data", (d) => {
      err += d;
      if (err.length > 100000) err = err.slice(-100000);
    });
    p.on("error", (e) => {
      clearTimeout(timer);
      reject(new Error(`Commande ${cmd} introuvable : ${e.message}`));
    });
    p.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) return resolve(sortie);
      const ligne = err.trim().split("\n").filter(Boolean).pop() || `code ${code}`;
      reject(new Error(ligne.slice(0, 200)));
    });
  });
}

// ---------- Fichiers temporaires ----------
function prefixeTmp() {
  return `dl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function fichiersDuPrefixe(prefixe) {
  try {
    return fs
      .readdirSync(DOSSIER_TMP)
      .filter((f) => f.startsWith(prefixe))
      .map((f) => path.join(DOSSIER_TMP, f));
  } catch {
    return [];
  }
}

export function nettoyerTmp(prefixe) {
  for (const f of fichiersDuPrefixe(prefixe)) {
    try {
      fs.unlinkSync(f);
    } catch {}
  }
}

function premierFichier(prefixe, extensions) {
  const fichiers = fichiersDuPrefixe(prefixe).filter(
    (f) => !f.endsWith(".part") && !f.endsWith(".ytdl") && extensions.includes(path.extname(f).toLowerCase())
  );
  if (!fichiers.length) return null;
  // Le plus gros fichier (la vidéo complète plutôt qu'une miniature).
  return fichiers.sort((a, b) => fs.statSync(b).size - fs.statSync(a).size)[0];
}

// ---------- Téléchargement HTTP ----------
export async function telechargerUrl(url, delaiMs) {
  const r = await fetch(url, {
    signal: AbortSignal.timeout(Math.max(3000, delaiMs)),
    redirect: "follow",
    headers: EN_TETES,
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const annonce = Number(r.headers.get("content-length") || 0);
  if (annonce > LIMITE_OCTETS) throw erreurTaille({ length: annonce });
  return Buffer.from(await r.arrayBuffer());
}

// ---------- yt-dlp ----------
async function viaYtDlp(plateforme, lien, { prefixe, audio, delai }) {
  const sortie = path.join(DOSSIER_TMP, prefixe).replace(/\\/g, "/") + ".%(ext)s";

  if (audio) {
    await executer(
      "yt-dlp",
      ["-x", "--audio-format", "mp3", "--no-playlist", "--no-progress", "--no-warnings", "-o", sortie, lien],
      delai
    );
    const f = premierFichier(prefixe, [".mp3"]);
    if (!f) throw new Error("Conversion audio impossible (ffmpeg absent ?).");
    return { type: "audio", items: [verifierTaille(fs.readFileSync(f))], ext: "mp3" };
  }

  await executer(
    "yt-dlp",
    [
      "--no-playlist",
      "--no-progress",
      "--no-warnings",
      "-f",
      "bv*+ba/b",
      "--merge-output-format",
      "mp4",
      "-o",
      sortie,
      lien,
    ],
    delai
  );

  const f = premierFichier(prefixe, [".mp4", ".webm", ".mkv", ".jpg", ".jpeg", ".png", ".webp"]);
  if (!f) throw new Error("Aucun fichier produit par yt-dlp.");
  const ext = path.extname(f).slice(1).toLowerCase();
  const buffer = verifierTaille(fs.readFileSync(f));
  if (["jpg", "jpeg", "png", "webp"].includes(ext)) return { type: "images", items: [buffer], ext };
  return { type: "video", items: [buffer], ext };
}

// ---------- API publique ----------
// Heuristique : on remonte le JSON et on récupère les URLs de médias.
// Les formes de réponse changent selon les services, d'où ce balayage.
export function extraireMedias(obj) {
  const videos = [];
  const images = [];
  const voir = (v) => {
    if (typeof v === "string") {
      const s = v.split("?")[0].toLowerCase();
      if (!/^https?:\/\//.test(v)) return;
      if (/\.(mp4|webm|mov)$/.test(s)) videos.push(v);
      else if (/\.(jpg|jpeg|png|webp)$/.test(s)) images.push(v);
    } else if (Array.isArray(v)) {
      v.forEach(voir);
    } else if (v && typeof v === "object") {
      Object.values(v).forEach(voir);
    }
  };
  voir(obj);
  return { videos: [...new Set(videos)], images: [...new Set(images)] };
}

function mediasDepuisReponse(json, plateforme) {
  // TikTok (tikwm) : play / hdplay = vidéo SANS filigrane.
  const d = json?.data;
  if (plateforme === "tiktok" && d && typeof d === "object") {
    const absolu = (u) =>
      typeof u === "string" && u.startsWith("http")
        ? u
        : typeof u === "string" && u.startsWith("/")
        ? `https://tikwm.com${u}`
        : null;
    const videos = [absolu(d.hdplay), absolu(d.play)].filter(Boolean);
    if (videos.length) {
      return {
        videos: [...new Set(videos)],
        images: [],
        titre: d.title || "",
        auteur: d.author?.unique_id || d.author?.nickname || "",
      };
    }
  }
  const m = extraireMedias(json);
  return { ...m, titre: "", auteur: "" };
}

async function viaApi(plateforme, lien, { debut }) {
  const constructeurs = APIS[plateforme] || [];
  if (!constructeurs.length) {
    throw new Error(
      plateforme === "snapchat"
        ? "Snapchat : aucune API publique disponible, installe yt-dlp sur le serveur."
        : "Aucune API publique disponible pour cette plateforme."
    );
  }

  const erreurs = [];
  for (const faire of constructeurs) {
    const restant = DELAI_TOTAL_MS - (Date.now() - debut);
    if (restant < 4000) {
      erreurs.push("délai total dépassé");
      break;
    }
    try {
      const reponse = await fetch(faire(lien), {
        signal: AbortSignal.timeout(Math.min(12000, restant)),
        headers: EN_TETES,
      });
      if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
      const json = await reponse.json();
      const m = mediasDepuisReponse(json, plateforme);
      if (!m.videos.length && !m.images.length) {
        // Le service répond mais refuse le lien : on remonte sa raison.
        const raison = json?.msg || json?.message || json?.error;
        throw new Error(raison ? String(raison).slice(0, 160) : "aucun média trouvé dans la réponse");
      }
      const restant2 = DELAI_TOTAL_MS - (Date.now() - debut);
      const legende = m.titre
        ? `📥 ${plateforme} · ${m.titre}${m.auteur ? ` (@${m.auteur})` : ""}`
        : `📥 ${lien}`;

      if (m.videos.length) {
        const buf = verifierTaille(await telechargerUrl(m.videos[0], restant2));
        return { type: "video", items: [buf], ext: "mp4", legende };
      }
      if (m.images.length) {
        const items = [];
        let total = 0;
        for (const u of m.images.slice(0, MAX_IMAGES)) {
          const buf = verifierTaille(await telechargerUrl(u, restant2));
          total += buf.length;
          if (total > LIMITE_OCTETS) throw erreurTaille({ length: total });
          items.push(buf);
        }
        return { type: "images", items, ext: "jpg", legende };
      }
      throw new Error("aucun média trouvé dans la réponse");
    } catch (e) {
      if (e?.code === "TAILLE") throw e; // pas la peine d'essayer une autre API
      erreurs.push(e?.message || String(e));
    }
  }

  throw new Error(
    `Téléchargement impossible (${erreurs.filter(Boolean).join(" ; ")}). Réessaie plus tard.`
  );
}

// ---------- Extraction audio (ffmpeg) ----------
async function enMp3(resultat, { prefixe, delai }) {
  let ffmpegCmd = "ffmpeg";
  try {
    const inst = await import("@ffmpeg-installer/ffmpeg");
    const bin = inst.default?.path || inst.path;
    if (bin && fs.existsSync(bin)) ffmpegCmd = bin;
  } catch {}

  const ext = resultat.type === "images" ? ".jpg" : ".mp4";
  const src = path.join(DOSSIER_TMP, `${prefixe}-src${ext}`);
  const dst = path.join(DOSSIER_TMP, `${prefixe}.mp3`);
  fs.writeFileSync(src, resultat.items[0]);
  await executer(
    ffmpegCmd,
    ["-y", "-i", src, "-vn", "-acodec", "libmp3lame", "-q:a", "4", dst],
    delai
  );
  if (!fs.existsSync(dst)) throw new Error("Conversion en mp3 impossible (ffmpeg absent ?).");
  return { type: "audio", items: [verifierTaille(fs.readFileSync(dst))], ext: "mp3", legende: resultat.legende };
}

// ---------- Point d'entrée ----------
// opts.audio : extraire le son en mp3 (ffmpeg), pour .tiktok audio <lien>.
export async function telechargerLien(plateforme, url, opts = {}) {
  const debut = Date.now();
  const lien = validerUrl(url, plateforme);
  const p = plateforme || detecterPlateforme(lien);
  if (!p) throw new Error("Plateforme non prise en charge : TikTok, Instagram ou Snapchat.");

  fs.mkdirSync(DOSSIER_TMP, { recursive: true });
  const prefixe = prefixeTmp();
  const ctx = { debut, prefixe };
  let erreurYt = null;

  try {
    let resultat = null;

    if (await ytDlpDispo()) {
      try {
        resultat = await viaYtDlp(p, lien, { ...ctx, audio: !!opts.audio, delai: DELAI_TOTAL_MS });
      } catch (e) {
        if (e?.code === "TAILLE") throw e;
        erreurYt = e;
        console.error("[telechargeur] yt-dlp échec :", e?.message || e);
      }
    }

    if (!resultat) {
      try {
        resultat = await viaApi(p, lien, ctx);
      } catch (e) {
        if (e?.code === "TAILLE") throw e;
        throw new Error(erreurYt ? `${e.message} [yt-dlp : ${erreurYt.message}]` : e.message);
      }
    }

    if (opts.audio && resultat.type !== "audio") {
      resultat = await enMp3(resultat, { ...ctx, delai: DELAI_TOTAL_MS - (Date.now() - debut) });
    }
    return resultat;
  } finally {
    nettoyerTmp(prefixe); // nettoyage de tmp/ après envoi ou échec
  }
}

// Envoi du résultat WhatsApp (vidéo, carrousel d'images ou audio).
export async function envoyerResultat(reply, jid, m, r) {
  const legende = r.legende || "📥 Téléchargé";
  if (r.type === "audio") {
    await reply(jid, { audio: r.items[0], mimetype: "audio/mpeg" }, m);
    return;
  }
  if (r.type === "images") {
    for (let i = 0; i < r.items.length; i++) {
      await reply(
        jid,
        i === 0
          ? { image: r.items[i], caption: legende }
          : { image: r.items[i] },
        m
      );
    }
    return;
  }
  await reply(jid, { video: r.items[0], mimetype: "video/mp4", caption: legende }, m);
}
