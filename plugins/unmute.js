import { groupSettingAction } from '../lib/group.js';

export default {
  name: 'unmute',
  category: "Groupe",
  pattern: 'unmute',
  desc: 'Rouvrir le groupe',
  run: groupSettingAction('not_announcement', '🔊 Groupe ouvert.'),
};
