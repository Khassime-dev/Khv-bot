import { groupSettingAction } from '../lib/group.js';

export default {
  name: 'mute',
  pattern: 'mute',
  desc: 'Fermer le groupe (seuls les admins écrivent)',
  run: groupSettingAction('announcement', '🔇 Groupe fermé.'),
};
