import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const dossier = path.dirname(fileURLToPath(import.meta.url));
const fichier = path.join(dossier, "..", "data", "langues.json");

const textes = {
  fr: {
    pong: "🏓 Pong : {ms} ms",
    lang_ok: "✅ Langue : français",
    lang_usage: "Langues disponibles : {liste}\nExemple : .lang en",
  },
  en: {
    pong: "🏓 Pong: {ms} ms",
    lang_ok: "✅ Language: English",
    lang_usage: "Available languages: {liste}\nExample: .lang fr",
  },
};

export const langues = Object.keys(textes);

const lire = () => {
  try {
    return JSON.parse(fs.readFileSync(fichier, "utf8"));
  } catch {
    return {};
  }
};

export const getLang = (jid) => {
  const defaut = langues.includes(process.env.LANG_BOT) ? process.env.LANG_BOT : "fr";
  return lire()[jid] || defaut;
};

export const setLang = (jid, l) => {
  const data = lire();
  data[jid] = l;
  fs.mkdirSync(path.dirname(fichier), { recursive: true });
  fs.writeFileSync(fichier, JSON.stringify(data, null, 2));
};

export const t = (jid, cle, vars = {}) => {
  let s = textes[getLang(jid)]?.[cle] ?? textes.fr[cle] ?? cle;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
};
