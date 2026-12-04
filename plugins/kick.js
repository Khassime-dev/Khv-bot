import { participantAction } from '../lib/group.js';

export default {
  name: 'kick',
  pattern: 'kick',
  desc: 'Expulser un membre (mention ou réponse)',
  
  run: participantAction('remove', 'expulsé(s)'),
};
