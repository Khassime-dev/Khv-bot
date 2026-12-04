#!/bin/bash
echo "=== Installation du bot ==="
read -p "Ton numéro WhatsApp avec l'indicatif, sans + (ex: 221771234567) : " NUM
KEY=$(head -c 24 /dev/urandom | base64 | tr -dc 'a-zA-Z0-9' | head -c 12)

cat > config.env <<EOF
PREFIX=.,!
SUDO=$NUM
PAIR_NUMBER=$NUM
PAIR_KEY=$KEY
EOF

npm install
echo ""
echo "✅ Prêt. Ta clé pour la page de connexion : $KEY"
echo "Ouvre ensuite la page de pairing (port 3000)."
node index.js
