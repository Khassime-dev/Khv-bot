# 🤖 Khv-bot

[![Guide](https://img.shields.io/badge/Guide-DEPLOY.md-1f6feb)](DEPLOY.md) [![Fork](https://img.shields.io/badge/Fork-_-f0883e)](https://github.com/Khassime-dev/Khv-bot/fork) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Liens rapides**

| | |
|---|---|
| 🔧 **Déployer** | [Guide (DEPLOY.md)](DEPLOY.md) |
| 🍴 **Fork** | [github.com/Khassime-dev/Khv-bot/fork](https://github.com/Khassime-dev/Khv-bot/fork) |

Bot WhatsApp multiservice : menu complet, outils, gestion de groupes, médias, blagues, citations, plusieurs langues. Sans API Meta, tout se fait depuis ton numéro — et plusieurs numéros peuvent partager le même bot.

## ✨ Ce qu'il fait

- **`.menu`** — la liste des commandes, style cadre, **générée automatiquement depuis les plugins** : une section par catégorie (BOT, OWNER, GROUPE, FUN, MÉDIA, OUTILS, LANGUES, AUTRES), commandes triées par ordre alphabétique.
- **`.alive`** — version, uptime, branche et propriétaire du bot.
- **Réaction temporaire** 👍 sur chaque commande reçue (retirée après 3 s) : le bot montre qu'il est actif sans ralentir la commande.
- **Multi-sessions** : plusieurs numéros liés en même temps (`MAX_SESSIONS`).
- **Webhook** entrant, citations (coran, hadiths, histoire), météo, création de stickers et conversion sticker → image, etc.

## 🚀 Installation (3 étapes, sans coder)

### 1. Fork le dépôt
Clique sur le bouton **Fork** en haut de cette page GitHub. Tu obtiens ta propre copie du bot.

### 2. Déploie-le
Va sur ton hébergeur de bots, crée un nouveau bot à partir de **ton fork**, puis renseigne :

| Réglage | Valeur |
|---|---|
| Commande d'installation | `npm install` |
| Commande de démarrage | `npm start` (ou `node index.js`) |
| Version de Node | 20 ou plus |

Optionnel mais recommandé : `npm run verify` vérifie le projet **sans connexion réseau** (syntaxe, plugins, secrets, sessions non versionnées).

Lance le bot.

### 3. Connecte ton WhatsApp
1. Ouvre la page de pairing de ton bot (adresse affichée dans les logs : `Page de pairing : http://IP:PORT/`), puis ouvre cette adresse dans un navigateur (l'adresse peut être celle donnée par l'hébergeur, ou `PUBLIC_URL`).
2. Saisis ton numéro **avec l'indicatif**, sans le `+` (ex : `221771234567`), puis clique sur **Obtenir le code**.
   - En mode `PAIRING_MODE=cle` (sinon `libre`, le défaut) la page demande aussi une clé secrète : elle est dans `data/pair.key`, ou dans ta variable `PAIR_KEY`.
3. Un code à 8 caractères s'affiche.
4. Dans WhatsApp : **Paramètres → Appareils connectés → Connecter avec le numéro de téléphone**, puis saisis le code.

C'est terminé, ton bot répond. Envoie `.menu` pour voir les commandes, `.alive` pour son état.

> ⚠️ Un numéro = une session : ne lance jamais deux fois le même numéro (WhatsApp déconnecte l'appareil).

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

## 👨‍💻 Pour les développeurs

- **Auteur** : [Khassime-dev](https://github.com/Khassime-dev)
- **Dépôt** : [Khassime-dev/Khv-bot](https://github.com/Khassime-dev/Khv-bot) — signale un bug via les **Issues**.
- Vérifie le projet sans réseau : `npm run verify` (syntaxe, plugins, secrets, sessions).

## 📜 Licence

Ce projet est distribué sous licence MIT. Voir [LICENSE](LICENSE).

## ❓ Problèmes fréquents

- **Je n'ai pas de clé** : en mode `libre` (défaut) il n'y en a pas ; en mode `cle`, elle est dans `data/pair.key`.
- **Le code ne s'affiche pas** : vérifie le numéro (indicatif inclus, sans `+`), et que `DRY_RUN` n'est pas réglé sur `1` (il désactive la liaison).
- **Je dois me reconnecter après un redémarrage** : ton hébergeur efface les fichiers. Choisis un hébergeur qui conserve les dossiers `session_*`.
- **Le bot ne répond plus après avoir lié un 2e appareil au même numéro** : WhatsApp a déconnecté la session — relie-la à nouveau depuis la page.
- **Déploiement détaillé, migration de sessions, dépannage** : voir [DEPLOY.md](DEPLOY.md).

---

Développé par Khassime-dev · [Licence MIT](LICENSE)
