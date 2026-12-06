import { participantAction } from '../lib/group.js';

export default {
  name: 'kick',
  category: "Groupe",
  pattern: 'kick',
  desc: 'Expulser un membre (mention ou réponse)',
  
  run: participantAction('remove', 'expulsé(s)'),
};
