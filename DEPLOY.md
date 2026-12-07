# Déployer Khv-bot sur un hébergeur externe (Bot-Hosting, panel Node.js)

## 1. Envoyer le dépôt
- Envoie le projet par **upload d'une archive zip** ou par **clone Git**.
- N'envoie **ni `node_modules/`, ni aucun dossier `session*`** (ce sont les sessions WhatsApp, elles se créent sur le serveur).

## 2. Fichier de démarrage
- Fichier d'entrée : **`index.js`** (ou commande de démarrage : `npm start`).

## 3. Installer les dépendances
```bash
npm install
```
Vérifie avant de déployer (sans connexion réseau) :
```bash
npm run verify
```

## 4. Variables d'environnement
Définis les variables dans l'onglet **Startup / Variables** du panneau (elles ont la priorité sur `config.env`) :
- `SERVER_PORT` (ou `PORT`) : port du serveur web, `SERVER_PORT` prime ; laisse vide pour prendre celui attribué par le panneau (défaut `3000`). Le serveur écoute sur `0.0.0.0`, donc sur toutes les adresses de la machine.
- `PAIRING_MODE=libre` (pairing sans clé) ou `cle`.
- `MAX_SESSIONS`, `PAIRING_MAX_PER_HOUR`, `PAIRING_TTL_MINUTES` (valeurs par défaut : 20, 5, 5).
- `OWNER_NUMBER` : ton numéro (il garde `.sessions` et `.delsession`).
- `TZ` : ton fuseau horaire (ex. `Africa/Dakar`).
- `PUBLIC_URL` : adresse publique de la page de pairing (optionnelle) — y mettre l'URL de ton sous-domaine.
- La liste complète avec commentaires est dans **`.env.example`**.

## 5. Démarrer
Clique sur **Start** dans le panneau. Le log affiche : port, mode, nombre de sessions et l'adresse de la page de pairing.

## 6. Page de pairing
Le serveur écoute sur `0.0.0.0` (port `SERVER_PORT`, sinon `PORT`, sinon `3000`). Deux façons d'ouvrir la page :
- **Sous-domaine (recommandé)** : dans le panneau d'hébergement, active le **sous-domaine** de ton bot (onglet Domaines / Sous-domaine, associé au port du serveur). La page est alors accessible en public : `https://ton-sous-domaine/`.
- **IP + port** : ouvre `http://IP:PORT/` avec le **port attribué par le panneau**.

Une fois la page ouverte :
1. saisis ton numéro **avec l'indicatif pays** (chiffres uniquement) ;
2. clique sur « Obtenir le code » ;
3. dans WhatsApp : **Appareils connectés > Connecter un appareil > Lier avec le numéro de téléphone**, puis saisis le code.

Le texte de la page te rappelle que tu autorises le bot à répondre à tes messages, et que tu peux te déconnecter à tout moment (WhatsApp > Appareils connectés, ou commande `.deconnecter`).

## 7. Test
```
GET http://IP:PORT/health
```
Réponse attendue : `{"status":"ok","sessions":0,"uptime":12}` (le champ `sessions` monte une fois les numéros liés).

## 8. Migrer des sessions existantes
1. **Arrête d'abord** le bot là où il tourne actuellement (ancien hébergeur / machine locale).
2. Copie les dossiers `session_*` à la racine du projet sur le nouveau serveur.
3. Redémarre : les sessions sont reprises automatiquement.
4. ⚠️ **Deux appareils connectés à la même session = déconnexion** : ne laisse jamais tourner les deux instances en même temps.

## 9. Dépannage
| Symptôme | Cause / solution |
|---|---|
| `port déjà occupé` au démarrage | Le panneau a attribué un autre port : mets `PORT` à la valeur du panneau et redémarre. |
| Bot tué au démarrage / « heap out of memory » | Mémoire insuffisante (512 Mo) : ferme les autres applications du panneau, évite `LOG_LEVEL=debug`. |
| `ERR_REQUIRE_ESM` ou erreur de version Node | Node trop ancien : il faut **Node >= 20** (réglage du panneau ou variable `NODE_VERSION`). |
| « Liaison non terminée » ou code expiré | La session n'a pas été validée à temps : recommence depuis la page. Elle est automatiquement purgée après `PAIRING_TTL_MINUTES` (5 min par défaut). |
| Session déconnectée après un redémarrage | WhatsApp a déconnecté le téléphone : relie-le à nouveau depuis la page (`.deconnecter` puis nouveau code). |
