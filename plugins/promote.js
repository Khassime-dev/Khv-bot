import { participantAction } from '../lib/group.js';

export default {
  name: 'promote',
  category: "Groupe",
  pattern: 'promote',
  desc: 'Nommer admin (mention ou réponse)',
  run: participantAction('promote', 'promu(s) admin'),
};
