# 🤖 Khv-bot

Bot WhatsApp multiservice : menu, outils, gestion de groupes, médias, plusieurs langues. Sans API Meta, tout se fait depuis ton numéro.

## 🚀 Installation (3 étapes, sans coder)

### 1. Fork le dépôt
Clique sur le bouton **Fork** en haut de cette page GitHub. Tu obtiens ta propre copie du bot.

### 2. Déploie-le
Va sur ton hébergeur de bots, crée un nouveau bot à partir de **ton fork**, puis renseigne :

| Réglage | Valeur |
|---|---|
| Commande d'installation | `npm install` |
| Commande de démarrage | `node index.js` |
| Version de Node | 20 ou plus |

Lance le bot.

### 3. Connecte ton WhatsApp
1. Ouvre les **logs** de ton bot. Tu y trouveras une ligne :
   `🔑 Clé de connexion : xxxxxxxxxxxx`
   Note cette clé.
2. Ouvre la **page de connexion** de ton bot (l'adresse web donnée par l'hébergeur).
3. Entre ta clé et ton numéro avec l'indicatif, sans le `+` (ex : `221771234567`).
4. Un code à 8 caractères s'affiche.
5. Dans WhatsApp : **Paramètres → Appareils connectés → Connecter avec le numéro de téléphone**, puis saisis le code.

C'est terminé, ton bot répond. Envoie `.menu` pour voir les commandes.

## ⚙️ Réglages (facultatif)

Tu peux ajouter ces variables chez ton hébergeur :

| Variable | Rôle |
|---|---|
| `PREFIX` | Préfixes des commandes (ex : `.,!`) |
| `SUDO` | Numéros administrateurs, séparés par des virgules |
| `PAIR_KEY` | Ta propre clé de connexion (sinon elle est générée) |
| `WEBHOOK_URL` | URL qui reçoit chaque message entrant en POST JSON. Si elle répond en 200 avec `{"reponse":"..."}`, le bot envoie ce texte dans la conversation (en citant le message). Laisser vide pour désactiver. |

## 🧩 Ajouter des commandes
Chaque commande est un fichier dans le dossier `plugins/`. Ajoute un fichier, relance le bot, et il est chargé tout
## ❓ Problèmes fréquents
- **Je n'ai pas de clé** : regarde les logs au démarrage.
- **Le code ne s'affiche pas** : vérifie le numéro (indicatif inclus, sans `+`) et la clé.
- **Je dois me reconnecter après un redémarrage** : ton hébergeur efface les fichiers. Choisis un hébergeur qui conserve le dossier `sessions/`.
