// Quiz de culture générale : .quiz lance une question, .quiz <réponse> vérifie.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const FICHIER = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "quiz.json");
const TTL = 5 * 60 * 1000; // 5 minutes par question
const etat = new Map(); // jid → { question, fin }

// Normalisation commune : minuscules, sans accent.
const norm = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

function charger() {
  try {
    const liste = JSON.parse(fs.readFileSync(FICHIER, "utf8"));
    return Array.isArray(liste) && liste.length ? liste : null;
  } catch {
    return null;
  }
}

// Nettoyage paresseux des questions expirées.
function nettoyer() {
  const maintenant = Date.now();
  for (const [cle, v] of etat) if (maintenant > v.fin) etat.delete(cle);
}

function nouvelleQuestion(jid, liste) {
  const ancienne = etat.get(jid)?.question;
  let q;
  do {
    q = liste[Math.floor(Math.random() * liste.length)];
  } while (liste.length > 1 && q === ancienne);
  const question = { question: q, fin: Date.now() + TTL };
  etat.set(jid, question);
  return q;
}

export default {
  name: "quiz",
  category: "Fun",
  desc: "Quiz de culture générale (.quiz pour une question, .quiz <réponse> pour répondre)",
  run: async ({ jid, args }) => {
    try {
      const liste = charger();
      if (!liste) return "❌ Quiz indisponible pour le moment.";

      nettoyer();
      const reponse = args.join(" ").trim();

      if (!reponse) {
        const q = nouvelleQuestion(jid, liste);
        return `🧠 Quiz : ${q.q}\nRéponds avec .quiz <réponse> (valable 5 minutes).`;
      }

      const et = etat.get(jid);
      if (!et) return "⏳ Écris .quiz pour lancer une question.";
      if (Date.now() > et.fin) {
        etat.delete(jid);
        return "⏳ Écris .quiz pour relancer.";
      }

      const juste = et.question.a.some((a) => norm(a) === norm(reponse));
      etat.delete(jid);
      const exp = et.question.exp ? `\n💡 ${et.question.exp}` : "";
      if (juste) return `✅ Correct !${exp}`;
      return `❌ Faux ! La bonne réponse était : ${et.question.a[0]}.${exp}`;
    } catch (e) {
      console.error("[quiz]", e.message);
      return "❌ Quiz indisponible.";
    }
  },
};
