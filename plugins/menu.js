import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Racine du projet (chemin relatif uniquement, compatible hébergeur externe).
const RACINE = path.join(__dirname, "..");

const LIMITE_LEGENDE = 4096; // Légende WhatsApp (image + texte).

// Sections du menu, dans l'ordre demandé.
const SECTIONS = ["BOT", "OWNER", "GROUPE", "ISLAM", "FUN", "MÉDIA", "OUTILS", "INFOS", "LANGUES"];
const AUTRES = "AUTRES";

// Catégories utilisées par les plugins -> nom de section affiché.
const ALIAS = {
  general: "BOT",
  bot: "BOT",
  owner: "OWNER",
  proprietaire: "OWNER",
  groupe: "GROUPE",
  group: "GROUPE",
  islam: "ISLAM",
  religion: "ISLAM",
  fun: "FUN",
  media: "MÉDIA",
  outils: "OUTILS",
  outil: "OUTILS",
  tools: "OUTILS",
  infos: "INFOS",
  information: "INFOS",
  langue: "LANGUES",
  langues: "LANGUES",
  lang: "LANGUES",
  autres: AUTRES,
  other: AUTRES,
};

const chiffres = (v) => String(v ?? "").replace(/\D/g, "");
const normaliser = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

// Nom de section d'une catégorie : inconnue = nom en majuscules (placé avant AUTRES).
function sectionDe(categorie) {
  if (!categorie) return AUTRES;
  const alias = ALIAS[normaliser(categorie)];
  if (alias) return alias;
  const brut = String(categorie).trim().toUpperCase();
  return brut || AUTRES;
}

function rang(section) {
  const i = SECTIONS.indexOf(section);
  if (i !== -1) return i;
  return section === AUTRES ? 900 : 500; // catégories inconnues : juste avant AUTRES
}

// Commande réservée au propriétaire : marqueur owner/ownerOnly ou catégorie OWNER.
const estReservee = (p, section) =>
  p?.owner === true || p?.ownerOnly === true || p?.reservedOwner === true || section === "OWNER";

const estProprietaire = (sender) => {
  const numero = chiffres(process.env.OWNER_NUMBER);
  return !!numero && chiffres(sender) === numero;
};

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

function formatUptime(sec) {
  const total = Math.max(0, Math.floor(Number(sec) || 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${h}h ${m}m ${s}s`;
}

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

// Image du menu : assets/menu.(jpg|jpeg|png), puis MENU_IMAGE_URL.
async function chargerImage() {
  const local = lireFichier(EXTENSIONS.map((e) => `menu.${e}`));
  if (local) return local;

  const url = String(process.env.MENU_IMAGE_URL || "").trim();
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

// Mime d'une URL : extension d'abord, sinon Content-Type, sinon image/jpeg.
function mimeDepuisUrl(reponse, url) {
  let mime = null;
  try {
    mime = mimeDepuisExtension(path.extname(new URL(url).pathname));
  } catch {}
  if (!mime) mime = String(reponse.headers?.get("content-type") || "").split(";")[0].trim();
  return mime && mime.startsWith("image/") ? mime : "image/jpeg";
}

// Générateur de texte : testable sans connexion WhatsApp.
export function genererMenu({ plugins, prefix = ".", pushName = "", sender = "" } = {}) {
  const toutes = [...(plugins?.values?.() || [])];
  const owner = estProprietaire(sender);

  // Regroupement par section. Les commandes du propriétaire vont dans OWNER
  // MENU et ne sont visibles que par le propriétaire.
  const groupes = new Map();
  for (const p of toutes) {
    if (!p?.name) continue;
    const section = sectionDe(p.category);
    const cible = estReservee(p, section) ? "OWNER" : section;
    if (cible === "OWNER" && !owner) continue;
    if (!groupes.has(cible)) groupes.set(cible, []);
    groupes.get(cible).push(p);
  }

  const nom = process.env.BOT_NAME || "Khv-bot";
  const entete = [
    `Hello, ${pushName || "toi"} 👋`,
    `*${nom}* | Version ${lireVersion()} | Uptime ${formatUptime(process.uptime())}`,
    `Préfixe : ${prefix} | Commandes : ${toutes.length}`,
  ];

  const titres = [...groupes.keys()].sort((a, b) => rang(a) - rang(b) || a.localeCompare(b));

  const blocs = [];
  for (const titre of titres) {
    const cmds = groupes.get(titre).sort((a, b) => a.name.localeCompare(b.name));
    if (!cmds.length) continue;
    blocs.push(
      [`< ${titre} MENU >`, ...cmds.map((p) => `| ${prefix}${p.name}`)].join("\n")
    );
  }

  return [...entete, "", blocs.join("\n\n"), "", `Powered by ${nom}`].join("\n");
}

export default {
  name: "menu",
  category: "Général",
  desc: "Afficher la liste des commandes",
  run: async ({ plugins, PREFIX, sock, jid, m, sender }) => {
    const texte = genererMenu({
      plugins,
      prefix: PREFIX,
      pushName: m?.pushName,
      sender,
    });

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
        // Légende trop longue : image seule, puis le texte dans un 2e message.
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
