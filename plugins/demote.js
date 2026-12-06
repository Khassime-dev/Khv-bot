import { participantAction } from '../lib/group.js';

export default {
  name: 'demote',
  category: "Groupe",
  pattern: 'demote',
  desc: 'Retirer le rôle admin (mention ou réponse)',
  run: participantAction('demote', 'rétrogradé(s)'),
};
