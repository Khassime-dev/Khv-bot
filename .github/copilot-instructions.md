Je développe mon propre bot WhatsApp multiservice en JavaScript (Node.js, ES modules), sur le modèle de Levanter, avec la librairie @whiskeysockets/baileys (connexion par QR code, pas l'API Meta).

Architecture :
- index.js : connexion Baileys, lecture des messages, chargement automatique des fichiers du dossier plugins/
- plugins/ : un fichier = une commande. Format : export default { name, desc, admin?, run }. La fonction run reçoit { sock, m, jid, args, sender, isAdmin, plugins, PREFIX } et renvoie le texte de la réponse.
- config.env : PREFIX et SUDO, chargés avec dotenv
- Ne jamais publier session/ ni config.env

Règles : code simple, commenté en français, async/await, try/catch pour qu'une commande ne plante jamais le bot, aucun secret en dur.

Aide-moi un plugin à la fois et explique simplement, car j'apprends.
