import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Racine du projet (chemin relatif uniquement, compatible hébergeur externe).
const RACINE = path.join(__dirname, "..");

const LIMITE_LEGENDE = 4096;

let versionCache = null;
function lireVersion() {
  if (versionCache) return versionCache;
  try {
    versionCache =
      JSON.parse(fs.readFileSync(path.join(RACINE, "package.json"), "utf8")).version || "1.0.0";
  } catch {
    versionCache = "1.0.0";
  }
  return versionCache;
}

// Branche : variable BRANCH, sinon .git/HEAD (lecture sécurisée), sinon "main".
function lireBranche() {
  const forcee = String(process.env.BRANCH || "").trim();
  if (forcee) return forcee;
  try {
    const tete = fs.readFileSync(path.join(RACINE, ".git", "HEAD"), "utf8").trim();
    if (tete.startsWith("gitdir:")) return "main"; // worktree : on ne devine pas
    const m = /^ref:\s*refs\/heads\/(.+)$/.exec(tete);
    if (m) return m[1].trim();
    if (tete) return tete.slice(0, 12); // SHA détaché
  } catch {}
  return "main";
}

function formatUptime(sec) {
  const total = Math.max(0, Math.floor(Number(sec) || 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${h}h ${m}m ${s}s`;
}

const ownerName = () => String(process.env.OWNER_NAME || "Khv").trim() || "Khv";
const botName = () => String(process.env.BOT_NAME || "Khv-bot").trim() || "Khv-bot";

// Extensions acceptées, dans l'ordre de recherche.
const EXTENSIONS = ["jpg", "jpeg", "png"];

// Type mime détecté d'après l'extension du fichier.
function mimeDepuisExtension(ext) {
  const e = String(ext || "").toLowerCase().replace(/^\./, "");
  if (e === "png") return "image/png";
  if (e === "jpg" || e === "jpeg") return "image/jpeg";
  return null;
}

// Premier fichier existant (et non vide) de la liste, avec son mime.
function lireFichier(candidats) {
  for (const nom of candidats) {
    try {
      const fichier = path.join(RACINE, "assets", nom);
      if (!fs.existsSync(fichier)) continue;
      const buffer = fs.readFileSync(fichier);
      if (!buffer.length) continue;
      return { buffer, mime: mimeDepuisExtension(path.extname(nom)) || "image/jpeg" };
    } catch {}
  }
  return null;
}

// Mime d'une URL : extension d'abord, sinon Content-Type, sinon image/jpeg.
function mimeDepuisUrl(reponse, url) {
  let mime = null;
  try {
    mime = mimeDepuisExtension(path.extname(new URL(url).pathname));
  } catch {}
  if (!mime) mime = String(reponse.headers?.get("content-type") || "").split(";")[0].trim();
  return mime && mime.startsWith("image/") ? mime : "image/jpeg";
}

// Image d'alive : assets/alive.(jpg|jpeg|png), sinon menu.* à la place,
// sinon ALIVE_IMAGE_URL.
async function chargerImage() {
  const local = lireFichier([
    ...EXTENSIONS.map((e) => `alive.${e}`),
    ...EXTENSIONS.map((e) => `menu.${e}`),
  ]);
  if (local) return local;

  const url = String(process.env.ALIVE_IMAGE_URL || "").trim();
  if (url) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (r.ok) {
        const buffer = Buffer.from(await r.arrayBuffer());
        if (buffer.length) return { buffer, mime: mimeDepuisUrl(r, url) };
      }
    } catch {}
  }
  return null;
}

// Générateur de texte : testable sans connexion WhatsApp.
export function genererAlive(pushName = "") {
  const nom = botName();
  const owner = ownerName();
  return [
    `Hello, ${pushName || "toi"},`,
    `This is *${nom}*.`,
    `A bot developed by ${owner}.`,
    "",
    `Version :- ${lireVersion()}`,
    `Uptime :- ${formatUptime(process.uptime())}`,
    `Owner :- ${owner}`,
    `Branch :- ${lireBranche()}`,
    "",
    "Type .menu for my command list.",
    "",
    `Powered by ${owner}`,
  ].join("\n");
}

export default {
  name: "alive",
  category: "Général",
  desc: "Statut du bot (version, uptime, branche)",
  run: async ({ sock, jid, m }) => {
    const texte = genererAlive(m?.pushName);

    const image = await chargerImage();
    if (image?.buffer && sock?.sendMessage) {
      try {
        if (texte.length <= LIMITE_LEGENDE) {
          await sock.sendMessage(
            jid,
            { image: image.buffer, mimetype: image.mime, caption: texte },
            { quoted: m }
          );
          return;
        }
        await sock.sendMessage(jid, { image: image.buffer, mimetype: image.mime }, { quoted: m });
        await sock.sendMessage(jid, { text: texte }, { quoted: m });
        return;
      } catch {
        // Envoi d'image impossible : on retombe sur le texte seul, sans erreur visible.
      }
    }
    return texte;
  },
};
