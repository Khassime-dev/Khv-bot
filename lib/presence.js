// Mode « toujours en ligne » (.online / .offline / .presence).
// Un intervalle par session (clé = le sock), jamais de doublon : chaque
// démarrage remplace l'intervalle précédent de la même session.
// Le réglage est global et vit dans data/presence.json → il survit au
// redémarrage du bot.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FICHIER = path.join(__dirname, "..", "data", "presence.json");
const INTERVALLE_MS = 60 * 1000; // rafraîchissement toutes les 60 s

// sock -> minuterie (un par session)
const minuteries = new Map();

export function lirePresence() {
  try {
    const e = JSON.parse(fs.readFileSync(FICHIER, "utf8"));
    return { actif: !!e?.actif, date: e?.date || null };
  } catch {
    return { actif: false, date: null };
  }
}

export function ecrirePresence(actif) {
  const etat = { actif: !!actif, date: Date.now() };
  fs.mkdirSync(path.dirname(FICHIER), { recursive: true });
  fs.writeFileSync(FICHIER, JSON.stringify(etat, null, 2));
  return etat;
}

// Envoi de présence sans jamais faire planter la session.
function basculer(sock, etat) {
  try {
    Promise.resolve(sock?.sendPresenceUpdate?.(etat)).catch((e) =>
      console.error("[presence]", e?.message || e)
    );
  } catch (e) {
    console.error("[presence]", e?.message || e);
  }
}

// Démarre (ou relance) le mode en ligne pour une session.
// Renvoie true si le mode est actif, false s'il est désactivé.
export function demarrerPresence(sock) {
  if (!sock) return false;
  arreterPresence(sock); // jamais deux intervalles pour la même session
  if (!lirePresence().actif) return false;

  basculer(sock, "available"); // immédiatement
  const t = setInterval(() => basculer(sock, "available"), INTERVALLE_MS);
  t.unref?.(); // ne maintient pas le processus ouvert
  minuteries.set(sock, t);
  return true;
}

// Arrête l'intervalle d'une session (sans toucher au réglage).
export function arreterPresence(sock) {
  const t = sock ? minuteries.get(sock) : null;
  if (t) {
    clearInterval(t);
    minuteries.delete(sock);
  }
}

// true si cette session a un intervalle en cours.
export const presenceEnCours = (sock) => !!sock && minuteries.has(sock);
