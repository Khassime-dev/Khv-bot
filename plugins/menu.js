// PARTIE 2 : MENU
// Commande : .menu

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const dossier = path.dirname(fileURLToPath(import.meta.url));

export default {
  name: 'menu',
  pattern: 'menu',
  desc: 'Affiche la liste des commandes',
  run: async ({ sock, m, jid }) => {
    const fichiers = fs
      .readdirSync(dossier)
      .filter((f) => f.endsWith('.js'))
      .sort();

    const lignes = [];
    for (const f of fichiers) {
      let cmd = f.replace('.js', '');
      let desc = '';
      try {
        const mod = await import(pathToFileURL(path.join(dossier, f)).href);
        const p = mod.default;
        if (p && typeof p.pattern === 'string') cmd = p.pattern;
        else if (p && typeof p.name === 'string') cmd = p.name;
        if (p && typeof p.desc === 'string') desc = p.desc;
      } catch {}
      lignes.push(`• .${cmd}${desc ? ' : ' + desc : ''}`);
    }

    const texte = `📋 *Galsen-Khv-bot*\n\n${lignes.join('\n')}`;
    await sock.sendMessage(jid, { text: texte }, { quoted: m });
  },
};

