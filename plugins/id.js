export default {
  name: "id",
  category: "Outils",
  desc: "Afficher les identifiants du chat et de l'expéditeur",
  run: async ({ jid, sender }) => `💬 Chat : ${jid}\n👤 Toi : ${sender}`,
};
