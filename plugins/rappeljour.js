// Rappel islamique du jour : exhortations générales statiques, sans citation ni source.
const EXHORTATIONS = [
  "Commence ta journée par la prière du Fajr.",
  "Pense à remercier pour ce que tu as avant de désirer ce qui te manque.",
  "Fais aujourd'hui un geste de bonté en secret.",
  "Reste patient : la patience est une force.",
  "Évite le jugement hâtif des autres.",
  "Pardonne, et allège ainsi ton cœur.",
  "Prends un moment pour lire et réfléchir aujourd'hui.",
  "Parle avec douceur, même en désaccord.",
  "Souviens-toi de ceux qui ont moins que toi et aide-les si tu peux.",
  "Garde l'intention pure dans ce que tu fais.",
  "Veille à ce que ta subsistance soit licite.",
  "Termine ta journée en remerciant pour ce qui s'est bien passé.",
  "Rappelle-toi d'Allah au milieu de l'agitation de la journée.",
  "Écoute plus que tu ne parles, aujourd'hui comme demain.",
];

export default {
  name: "rappeljour",
  category: "Islam",
  desc: "Un rappel islamique du jour (exhortation générale du jour)",
  run: async () => {
    try {
      const index = Math.floor(Date.now() / 86400000) % EXHORTATIONS.length;
      return `🕌 *Rappel du jour*\n\n${EXHORTATIONS[index]}`;
    } catch (e) {
      console.error("[rappeljour]", e.message);
      return "❌ Rappel indisponible, réessaie.";
    }
  },
};
