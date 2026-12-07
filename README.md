<div align="center">

# 🤖 Khv-bot

**Bot WhatsApp multiservice, multi-sessions, sans API Meta.**
Menu automatique, outils, gestion de groupes, médias, citations, plusieurs langues.

[![Guide](https://img.shields.io/badge/Guide-DEPLOY.md-1f6feb)](DEPLOY.md)
[![Fork](https://img.shields.io/badge/Fork-_-f0883e)](https://github.com/Khassime-dev/Khv-bot/fork)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![Node](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)
![Baileys](https://img.shields.io/badge/WhatsApp-Baileys-25D366?logo=whatsapp&logoColor=white)

</div>

---

## 🔗 Liens rapides

| | |
|---|---|
| 🚀 **Déployer le bot** | [Guide (DEPLOY.md)](DEPLOY.md) |
| 🍴 **Fork du dépôt** | [github.com/Khassime-dev/Khv-bot/fork](https://github.com/Khassime-dev/Khv-bot/fork) |

---

## 🚀 Déploiement en 3 étapes

### 1. Fork
Clique sur **Fork** en haut de cette page pour obtenir ta propre copie.

### 2. Déploie
Crée un bot chez ton hébergeur à partir de ton fork avec ces réglages :

| Réglage | Valeur |
|---|---|
| Installation | `npm install` |
| Démarrage | `npm start` |
| Node | `20` ou plus |
| Fichier principal | `index.js` |

Renseigne ces variables (onglet *Startup / Variables* de l'hébergeur) :

| Variable | Exemple | Rôle |
|---|---|---|
| `OWNER_NUMBER` | `221771234567` | Ton numéro, avec l'indicatif, sans `+` |
| `OWNER_NAME` | `Khv` | Ton nom affiché dans `.alive` |
| `PREFIX` | `.` | Préfixe des commandes |

Lance le bot. Les autres réglages sont facultatifs (voir [`.env.example`](.env.example)).

Optionnel mais recommandé : `npm run verify` vérifie le projet **sans connexion réseau** (syntaxe, plugins, secrets, sessions non versionnées).

### 3. Connecte ton WhatsApp
1. Ouvre la page de pairing de ton bot (adresse affichée dans les logs : `Page de pairing : http://IP:PORT/`). Le serveur écoute sur `0.0.0.0` avec le port `SERVER_PORT`, sinon `PORT`, sinon `3000` : sur un hébergeur à panneau, **active le sous-domaine** de ton bot dans le panneau (Domaines / Sous-domaine, associé à ce port), puis ouvre `https://ton-sous-domaine/` dans un navigateur — c'est la même page, en adresse publique. Sinon ouvre `http://IP:PORT/` (l'adresse peut être celle donnée par l'hébergeur, ou `PUBLIC_URL`).
2. Saisis ton numéro **avec l'indicatif**, sans le `+` (ex : `221771234567`), puis clique sur **Obtenir le code**.
   - En mode `PAIRING_MODE=cle` (sinon `libre`, le défaut) la page demande aussi une clé secrète : elle est dans `data/pair.key`, ou dans ta variable `PAIR_KEY`.
3. Un code à 8 caractères s'affiche.
4. Dans WhatsApp : **Paramètres → Appareils connectés → Connecter avec le numéro de téléphone**, puis saisis le code.

Envoie `.menu` : le bot répond.

> ⚠️ Un numéro = une session. Ne lance jamais le même numéro sur deux serveurs en même temps, WhatsApp déconnecterait l'appareil.

---

## ✨ Fonctionnalités

- **Menu automatique** : `.menu` génère une section par catégorie depuis les plugins.
- **Multi-sessions** : plusieurs numéros liés en même temps (`MAX_SESSIONS`).
- **Pairing en libre accès** : chaque utilisateur lie son propre numéro depuis la page web.
- **`.alive`** : version, uptime, branche et propriétaire du bot.
- **Réaction temporaire** 👍 sur chaque commande pour montrer que le bot est actif.
- **Webhook** entrant, citations (coran, hadiths, histoire), météo, stickers et conversion sticker → image.
- **Plugins** : une commande = un fichier dans `plugins/`.

## 🎛️ Commandes

Le menu affiché par `.menu` reflète ce tableau, mais il se met à jour **tout seul** dès qu'un plugin est ajouté.

| Section | Commandes |
|---|---|
| BOT | `.ping` `.alive` `.menu` |
| OWNER | *vide pour l'instant* : elle ne s'affiche que pour `OWNER_NUMBER`, dès qu'un plugin déclare `owner: true` |
| GROUPE | `.kick` `.promote` `.demote` `.mute` `.unmute` `.tagall` `.hidetag` `.link` `.groupinfo` |
| FUN | `.ball` `.blague` `.coin` `.dice` `.ship` |
| MÉDIA | `.sticker` `.toimg` `.pp` |
| OUTILS | `.botinfo` `.calc` `.heure` `.id` `.meteo` `.status`² `.vv`² `.sessions` |
| LANGUES | `.lang` |
| AUTRES | `.citation` |

² `.status` et `.vv` refusent les non-propriétaires (marqueur `admin`).
`.sessions` a les alias `.delsession` et `.deconnecter` : `.sessions` / `.delsession` sont réservés au propriétaire, `.deconnecter` déconnecte ta propre session (à chacun la sienne).

## ⚙️ Réglages (facultatif)

Ajoute ces variables chez ton hébergeur (elles ont la priorité sur `config.env` ; la liste complète commentée est dans `.env.example`) :

| Variable | Rôle |
|---|---|
| `PREFIX` | Préfixes des commandes (ex : `.,!`) |
| `BOT_NAME` | Nom affiché dans `.menu` et `.alive` (défaut `Khv-bot`) |
| `OWNER_NUMBER` | Ton numéro : garde `.sessions` / `.delsession` et affiche OWNER MENU |
| `OWNER_NAME` | Ton nom affiché par `.alive` (défaut `Khv`) |
| `SUDO` | Numéros autorisés, séparés par des virgules |
| `BRANCH` | Branche affichée par `.alive` (sinon `.git/HEAD`, sinon `main`) |
| `MENU_IMAGE_URL` | URL de l'image envoyée avec `.menu` (sinon `assets/menu.*`) |
| `ALIVE_IMAGE_URL` | URL de l'image envoyée par `.alive` (sinon `assets/alive.*`, puis `assets/menu.*`) |
| `REACT_ON_COMMAND` | `1` (défaut) = réaction 👍 sur les commandes, `0` = désactivé |
| `REACT_EMOJI` | Emoji de réaction (défaut 👍) |
| `REACT_DURATION_MS` | Durée de la réaction en ms (défaut `3000`) |
| `PAIRING_MODE` | `libre` (défaut, sans clé) ou `cle` |
| `PAIR_KEY` | Ta propre clé de connexion (sinon générée dans `data/pair.key`) |
| `WEBHOOK_URL` | URL qui reçoit chaque message entrant en POST JSON. Si elle répond en 200 avec `{"reponse":"..."}`, le bot envoie ce texte dans la conversation (en citant le message). Laisser vide pour désactiver. |
| `MAX_SESSIONS` | Nombre maximum de sessions simultanées (défaut 20) |
| `TZ` | Fuseau horaire (ex : `Africa/Dakar`) |

## 🖼️ Images de `.menu` et `.alive`

- Dépose une image dans `assets/` : **`menu.jpg`**, **`menu.jpeg`** ou **`menu.png`** pour le menu, **`alive.jpg`**, **`alive.jpeg`** ou **`alive.png`** pour `.alive`.
- Si `assets/alive.*` est absent, `.alive` utilise `assets/menu.*` à la place.
- Sans fichier local, utilise `MENU_IMAGE_URL` / `ALIVE_IMAGE_URL`.
- Aucune image → le bot envoie le texte seul. Si l'envoi de l'image échoue, il retombe sur le texte, sans erreur visible.

## 🧩 Ajouter des commandes

Chaque commande est un fichier dans le dossier `plugins/`. Ajoute un fichier, relance le bot : il est chargé tout seul **et apparaît dans `.menu`** sous sa catégorie.

```js
export default {
  name: "hello",            // → .hello
  category: "Fun",          // BOT, OWNER, GROUPE, FUN, MÉDIA, OUTILS, LANGUES…
  desc: "Dire bonjour",
  run: async () => "Hello !",
};
```

- Sans `category` → la commande va dans **AUTRES** ; une catégorie inconnue crée sa section juste avant AUTRES.
- Ajoute `owner: true` pour une commande réservée : elle n'apparaît que dans OWNER MENU, et seulement pour le propriétaire.

---

## 🧑‍💻 Pour les développeurs

**Stack** : Node.js 20+, Baileys, architecture à plugins.

```bash
git clone https://github.com/Khassime-dev/Khv-bot.git
cd Khv-bot
npm install
cp .env.example config.env   # puis adapte les valeurs
npm start
```

- **Auteur** : [Khassime-dev](https://github.com/Khassime-dev)
- **Dépôt** : [Khassime-dev/Khv-bot](https://github.com/Khassime-dev/Khv-bot) — signale un bug via les **Issues**.
- **Vérification avant déploiement** : `npm run verify` (syntaxe, plugins, secrets, sessions non versionnées, sans réseau).
- **Variables avancées** (images, réactions, webhook, limites) : voir [`.env.example`](.env.example).

## 📜 Licence

Ce projet est distribué sous licence MIT. Voir [LICENSE](LICENSE).

## ❓ Problèmes fréquents

| Problème | Solution |
|---|---|
| Je n'ai pas de clé | En mode `libre` (défaut) il n'y en a pas ; en mode `cle`, elle est dans `data/pair.key`. |
| Le code de pairing ne s'affiche pas | Vérifie le numéro (indicatif inclus, sans `+`) et que `DRY_RUN` n'est pas réglé sur `1`. |
| Je dois me reconnecter après un redémarrage | Ton hébergeur efface les fichiers : choisis-en un qui conserve les dossiers `session_*`. |
| Le bot ne répond plus | Le numéro a été lié à un autre appareil : refais le pairing. |

Guide détaillé, migration de sessions et dépannage : [DEPLOY.md](DEPLOY.md).

---

<div align="center">

Développé par **Khassime-dev** · [Licence MIT](LICENSE)

</div>
