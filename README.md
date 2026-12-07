<div align="center">

# 🤖 Khv-bot

**Bot WhatsApp multiservice, multi-sessions, sans API Meta.**
Menu automatique, outils, gestion de groupes, médias, citations, plusieurs langues.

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
1. Ouvre la [page de pairing](LIEN_PAIRING).
2. Saisis ton numéro avec l'indicatif, sans `+` (ex : `221771234567`) puis clique sur **Obtenir le code**.
3. Dans WhatsApp : **Paramètres → Appareils connectés → Connecter avec le numéro de téléphone**, puis saisis le code à 8 caractères.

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

**Vérification avant déploiement** : `npm run verify` (syntaxe, plugins, secrets, sessions non versionnées, sans réseau).

**Variables avancées** (images, réactions, webhook, limites) : voir [`.env.example`](.env.example).

---

<div align="center">

Développé par **Khv** · Licence MIT

</div>
