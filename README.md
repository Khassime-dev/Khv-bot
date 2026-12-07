<div align="center">

# 🤖 Khv-bot

<<<<<<< HEAD
[![Guide](https://img.shields.io/badge/Guide-DEPLOY.md-1f6feb)](DEPLOY.md) [![Fork](https://img.shields.io/badge/Fork-_-f0883e)](https://github.com/Khassime-dev/Khv-bot/fork) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Liens rapides**

| | |
|---|---|
| 🔧 **Déployer** | [Guide (DEPLOY.md)](DEPLOY.md) |
| 🍴 **Fork** | [github.com/Khassime-dev/Khv-bot/fork](https://github.com/Khassime-dev/Khv-bot/fork) |

Bot WhatsApp multiservice : menu complet, outils, gestion de groupes, médias, blagues, citations, plusieurs langues. Sans API Meta, tout se fait depuis ton numéro — et plusieurs numéros peuvent partager le même bot.
=======
**Bot WhatsApp multiservice, multi-sessions, sans API Meta.**
Menu automatique, outils, gestion de groupes, médias, citations, plusieurs langues.
>>>>>>> dd6cbf7ffdff32c20c4c46121f629e3374e004e9

[![Déployer](https://img.shields.io/badge/🚀_Déployer-LIEN_DEPLOIEMENT-success?style=for-the-badge)](LIEN_DEPLOIEMENT)
[![Pairing](https://img.shields.io/badge/📲_Obtenir_mon_code-LIEN_PAIRING-blue?style=for-the-badge)](LIEN_PAIRING)

![Node](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)
![Baileys](https://img.shields.io/badge/WhatsApp-Baileys-25D366?logo=whatsapp&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

</div>

---

## 🔗 Liens rapides

| | |
|---|---|
| 🚀 **Déployer le bot** | [LIEN_DEPLOIEMENT](LIEN_DEPLOIEMENT) |
| 📲 **Obtenir mon code de pairing** | [LIEN_PAIRING](LIEN_PAIRING) |
| 🍴 **Fork du dépôt** | bouton **Fork** en haut de la page |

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

### 3. Connecte ton WhatsApp
<<<<<<< HEAD
1. Ouvre la page de pairing de ton bot (adresse affichée dans les logs : `Page de pairing : http://IP:PORT/`), puis ouvre cette adresse dans un navigateur (l'adresse peut être celle donnée par l'hébergeur, ou `PUBLIC_URL`).
2. Saisis ton numéro **avec l'indicatif**, sans le `+` (ex : `221771234567`), puis clique sur **Obtenir le code**.
   - En mode `PAIRING_MODE=cle` (sinon `libre`, le défaut) la page demande aussi une clé secrète : elle est dans `data/pair.key`, ou dans ta variable `PAIR_KEY`.
3. Un code à 8 caractères s'affiche.
4. Dans WhatsApp : **Paramètres → Appareils connectés → Connecter avec le numéro de téléphone**, puis saisis le code.
=======
1. Ouvre la [page de pairing](LIEN_PAIRING).
2. Saisis ton numéro avec l'indicatif, sans `+` (ex : `221771234567`) puis clique sur **Obtenir le code**.
3. Dans WhatsApp : **Paramètres → Appareils connectés → Connecter avec le numéro de téléphone**, puis saisis le code à 8 caractères.
>>>>>>> dd6cbf7ffdff32c20c4c46121f629e3374e004e9

Envoie `.menu` : le bot répond.

> ⚠️ Un numéro = une session. Ne lance jamais le même numéro sur deux serveurs en même temps, WhatsApp déconnecterait l'appareil.

---

## ✨ Fonctionnalités

- **Menu automatique** : `.menu` génère une section par catégorie depuis les plugins.
- **Multi-sessions** : plusieurs numéros liés en même temps.
- **Pairing en libre accès** : chaque utilisateur lie son propre numéro depuis la page web.
- **Réaction temporaire** 👍 sur chaque commande pour montrer que le bot est actif.
- **Plugins** : une commande = un fichier dans `plugins/`.

## 🎛️ Commandes

| Catégorie | Commandes |
|---|---|
| Bot | `.menu` `.alive` `.ping` |
| Groupe | `.kick` `.promote` `.demote` `.mute` `.unmute` `.tagall` `.hidetag` `.link` `.groupinfo` |
| Fun | `.ball` `.blague` `.coin` `.dice` `.ship` |
| Média | `.sticker` `.toimg` `.pp` |
| Outils | `.botinfo` `.calc` `.heure` `.id` `.meteo` |
| Langues | `.lang` |
| Autres | `.citation` |

Tape `.menu` pour la liste à jour.

---

## ❓ Problèmes fréquents

| Problème | Solution |
|---|---|
| Le code de pairing ne s'affiche pas | Vérifie le numéro (indicatif inclus, sans `+`). |
| Je dois me reconnecter après un redémarrage | Ton hébergeur efface les fichiers : choisis-en un qui conserve les dossiers `session_*`. |
| Le bot ne répond plus | Le numéro a été lié à un autre appareil : refais le pairing. |

Guide détaillé et dépannage : [DEPLOY.md](DEPLOY.md).

---

## 🧑‍💻 Pour les développeurs

**Stack** : Node.js 20+, Baileys, architecture à plugins.

```bash
git clone https://github.com/<TON-PSEUDO>/Khv-bot.git
cd Khv-bot
npm install
cp .env.example config.env   # puis adapte les valeurs
npm start
```

**Ajouter une commande** : crée un fichier dans `plugins/`, il est chargé automatiquement et apparaît dans `.menu`.

```js
export default {
  name: "hello",
  category: "Fun",
  desc: "Dire bonjour",
  run: async () => "Hello !",
};
```

| Option | Effet |
|---|---|
| `category` | Section du menu (sans valeur : AUTRES) |
| `owner: true` | Commande réservée au propriétaire |

<<<<<<< HEAD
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
=======
**Vérification avant déploiement** : `npm run verify` (syntaxe, plugins, secrets, sessions non versionnées, sans réseau).

**Variables avancées** (images, réactions, webhook, limites) : voir [`.env.example`](.env.example).

---

<div align="center">

Développé par **Khv** · Licence MIT

</div>
>>>>>>> dd6cbf7ffdff32c20c4c46121f629e3374e004e9
