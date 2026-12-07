const WS = "https://fr.wikisource.org/wiki/";
const U = {
  candide: WS + "Candide",
  condamne: WS + "Le_Dernier_Jour_d%27un_condamn%C3%A9",
  miserables: WS + "Les_Mis%C3%A9rables",
  notreDame: WS + "Notre-Dame_de_Paris",
  contemplations: WS + "Les_Contemplations",
  hernani: WS + "Hernani",
  mousquetaires: WS + "Les_Trois_Mousquetaires",
  monteCristo: WS + "Le_Comte_de_Monte-Cristo",
  rougeNoir: WS + "Le_Rouge_et_le_Noir",
  petitPrince: "https://www.antoinedesaintexupery.org/ouvrage/le-petit-prince-1943/",
  bovary: WS + "Madame_Bovary",
  germinal: WS + "Germinal",
  goriot: WS + "Le_P%C3%A8re_Goriot",
  fleurs: WS + "Les_Fleurs_du_mal",
  horla: WS + "Le_Horla",
  fables: WS + "Fables_de_La_Fontaine",
  caracteres: WS + "Les_Caract%C3%A8res",
  misanthrope: WS + "Le_Misanthrope",
};

const q = (n, text, author, speaker, work, reference, sourceUrl, status = "VERIFIE") => ({
  id: "book-" + String(n).padStart(3, "0"),
  text,
  author,
  speaker,
  work,
  reference,
  source: sourceUrl.includes("wikisource") ? "Wikisource" : "Site documentaire Saint-Exupéry",
  sourceUrl,
  status,
});

export const BOOK_QUOTES = [
  // --- Voltaire, Candide ---
  q(1, "Cela est bien dit, répondit Candide, mais il faut cultiver notre jardin.", "Voltaire", "Candide", "Candide ou l'Optimisme", "Chapitre XXX", U.candide),
  q(2, "Sa physionomie annonçait son âme.", "Voltaire", "Narrateur", "Candide ou l'Optimisme", "Chapitre I", U.candide),
  q(3, "Tout étant fait pour une fin, tout est nécessairement pour la meilleure fin.", "Voltaire", "Pangloss", "Candide ou l'Optimisme", "Chapitre I", U.candide),
  q(4, "Les hommes ne sont faits que pour se secourir les uns les autres.", "Voltaire", "Un recruteur bulgare", "Candide ou l'Optimisme", "Chapitre II", U.candide),
  q(5, "Dieu ne leur a donné ni canons de vingt-quatre, ni baïonnettes, et ils se sont fait des baïonnettes et des canons pour se détruire.", "Voltaire", "Jacques l'anabaptiste", "Candide ou l'Optimisme", "Chapitre IV", U.candide),
  q(6, "L'amour, le consolateur du genre humain, le conservateur de l'univers, l'âme de tous les êtres sensibles, le tendre amour.", "Voltaire", "Pangloss", "Candide ou l'Optimisme", "Chapitre IV", U.candide),
  q(7, "Le travail éloigne de nous trois grands maux, l'ennui, le vice et le besoin.", "Voltaire", "Le vieillard turc", "Candide ou l'Optimisme", "Chapitre XXX", U.candide),
  q(8, "Travaillons sans raisonner, dit Martin ; c'est le seul moyen de rendre la vie supportable.", "Voltaire", "Martin", "Candide ou l'Optimisme", "Chapitre XXX", U.candide),

  // --- Victor Hugo ---
  q(9, "Je pouvais penser à ce que je voulais, j'étais libre.", "Victor Hugo", "Le condamné", "Le Dernier Jour d'un condamné", "Chapitre I", U.condamne),
  q(10, "Sire, vous regardez un bonhomme, et moi je regarde un grand homme. Chacun de nous peut profiter.", "Victor Hugo", "Monseigneur Myriel", "Les Misérables", "Tome I, Fantine, livre I, chapitre I", U.miserables),
  q(11, "Tant qu'il y aura sur la terre ignorance et misère, des livres de la nature de celui-ci pourront ne pas être inutiles.", "Victor Hugo", "Auteur", "Les Misérables", "Préface, Hauteville-House, 1862", U.miserables),
  q(12, "Hélas ! dit-il, ceci tuera cela.", "Victor Hugo", "Claude Frollo", "Notre-Dame de Paris", "Livre V, chapitre II — Ceci tuera cela", U.notreDame),
  q(13, "Le rat du Nil tue le crocodile, l'espadon tue la baleine, le livre tuera l'édifice !", "Victor Hugo", "Claude Frollo", "Notre-Dame de Paris", "Livre V, chapitre II — Ceci tuera cela", U.notreDame),
  q(14, "Et quand j'arriverai, je mettrai sur ta tombe un bouquet de houx vert et de bruyère en fleur.", "Victor Hugo", "Le poète", "Les Contemplations", "Livre IV, Pauca meae, XIV — Demain, dès l'aube…", U.contemplations),

  // --- Dumas ---
  q(15, "Tous pour un, un pour tous.", "Alexandre Dumas", "Les mousquetaires", "Les Trois Mousquetaires", "Chapitre à confirmer", U.mousquetaires, "A_VERIFIER"),
  q(16, "Toute la sagesse humaine est dans ces deux mots : Attendre et espérer !", "Alexandre Dumas", "Edmond Dantès", "Le Comte de Monte-Cristo", "Chapitre 117, lettre à Maximilien Morrel", U.monteCristo),

  // --- Stendhal ---
  q(17, "La petite ville de Verrières peut passer pour l'une des plus jolies de la Franche-Comté.", "Stendhal", "Narrateur", "Le Rouge et le Noir", "Livre I, chapitre I", U.rougeNoir),

  // --- Saint-Exupéry ---
  q(18, "Droit devant soi on ne peut pas aller bien loin…", "Antoine de Saint-Exupéry", "Le petit prince", "Le Petit Prince", "Chapitre III", U.petitPrince),
  q(19, "Les enfants doivent être très indulgents envers les grandes personnes.", "Antoine de Saint-Exupéry", "Narrateur", "Le Petit Prince", "Chapitre IV", U.petitPrince),
  q(20, "C'est tellement mystérieux, le pays des larmes.", "Antoine de Saint-Exupéry", "Narrateur", "Le Petit Prince", "Chapitre VII", U.petitPrince),
  q(21, "Il est bien plus difficile de se juger soi-même que de juger autrui.", "Antoine de Saint-Exupéry", "Le roi", "Le Petit Prince", "Chapitre X", U.petitPrince),
  q(22, "Il faut exiger de chacun ce que chacun peut donner.", "Antoine de Saint-Exupéry", "Le roi", "Le Petit Prince", "Chapitre X", U.petitPrince),
  q(23, "Quand on veut faire de l'esprit, il arrive qu'on mente un peu.", "Antoine de Saint-Exupéry", "Narrateur", "Le Petit Prince", "Chapitre XVII", U.petitPrince),

  // --- Flaubert ---
  q(24, "Elle souhaitait à la fois mourir et habiter Paris.", "Gustave Flaubert", "Narrateur", "Madame Bovary", "Partie I, après le bal de la Vaubyessard", U.bovary),
  q(25, "Elle n'aimait la mer qu'à cause de ses tempêtes, et la verdure seulement lorsqu'elle était clair-semée parmi les ruines.", "Gustave Flaubert", "Narrateur", "Madame Bovary", "Partie I, chapitre VI", U.bovary),

  // --- Zola ---
  q(26, "Dans la plaine rase, sous la nuit sans étoiles, d'une obscurité et d'une épaisseur d'encre, un homme suivait seul la grande route de Marchiennes à Montsou.", "Émile Zola", "Narrateur", "Germinal", "Première partie, chapitre I", U.germinal),
  q(27, "Une seule idée occupait sa tête vide d'ouvrier sans travail et sans gîte, l'espoir que le froid serait moins vif après le lever du jour.", "Émile Zola", "Narrateur", "Germinal", "Première partie, chapitre I", U.germinal),

  // --- Balzac ---
  q(28, "Le secret des grandes fortunes sans cause apparente est un crime oublié, parce qu'il a été proprement fait.", "Honoré de Balzac", "Vautrin", "Le Père Goriot", "Passage de Vautrin à Rastignac", U.goriot),
  q(29, "À nous deux maintenant !", "Honoré de Balzac", "Rastignac", "Le Père Goriot", "Dernière phrase du roman", U.goriot),

  // --- Baudelaire ---
  q(30, "La Nature est un temple où de vivants piliers", "Charles Baudelaire", "Le poète", "Les Fleurs du mal", "Spleen et Idéal, IV — Correspondances", U.fleurs),
  q(31, "Heureux celui qui peut d'une aile vigoureuse s'élancer vers les champs lumineux et sereins", "Charles Baudelaire", "Le poète", "Les Fleurs du mal", "Spleen et Idéal, III — Élévation", U.fleurs),
  q(32, "Nous alimentons nos aimables remords, comme les mendiants nourrissent leur vermine.", "Charles Baudelaire", "Le poète", "Les Fleurs du mal", "Au lecteur", U.fleurs),
  q(33, "Et le riche métal de notre volonté est tout vaporisé par ce savant chimiste.", "Charles Baudelaire", "Le poète", "Les Fleurs du mal", "Au lecteur", U.fleurs),

  // --- Maupassant ---
  q(34, "J'aime cette terre, et j'aime y vivre parce que j'y ai mes racines.", "Guy de Maupassant", "Narrateur", "Le Horla", "Journal, entrée du 8 mai", U.horla),

  // --- Hugo, Hernani ---
  q(35, "Je suis une force qui va !", "Victor Hugo", "Hernani", "Hernani", "Acte III, scène 4", U.hernani),
  q(36, "Où vais-je ? je ne sais.", "Victor Hugo", "Hernani", "Hernani", "Acte III, scène 4", U.hernani),
  q(37, "Je descends, je descends, et jamais ne m'arrête.", "Victor Hugo", "Hernani", "Hernani", "Acte III, scène 4", U.hernani),
  q(38, "Une voix me dit : Marche !", "Victor Hugo", "Hernani", "Hernani", "Acte III, scène 4", U.hernani),
  q(39, "Malheur à qui me touche !", "Victor Hugo", "Hernani", "Hernani", "Acte III, scène 4 (à confirmer)", U.hernani, "A_VERIFIER"),
  q(40, "Vous êtes mon lion superbe et généreux !", "Victor Hugo", "Doña Sol", "Hernani", "Acte à confirmer", U.hernani, "A_VERIFIER"),

  // --- La Fontaine, Fables ---
  q(41, "La Cigale, ayant chanté tout l'été, se trouva fort dépourvue quand la bise fut venue.", "Jean de La Fontaine", "Narrateur", "Fables", "Livre I, fable 1 — La Cigale et la Fourmi", U.fables),
  q(42, "Vous chantiez ? j'en suis fort aise. Eh bien ! dansez maintenant.", "Jean de La Fontaine", "La Fourmi", "Fables", "Livre I, fable 1 — La Cigale et la Fourmi", U.fables),
  q(43, "Apprenez que tout flatteur vit aux dépens de celui qui l'écoute.", "Jean de La Fontaine", "Le Renard", "Fables", "Livre I, fable 2 — Le Corbeau et le Renard", U.fables),
  q(44, "Un Loup n'avait que les os et la peau.", "Jean de La Fontaine", "Narrateur", "Fables", "Livre I, fable 5 — Le Loup et le Chien", U.fables),
  q(45, "Il ne tiendra qu'à vous, beau sire, d'être aussi gras que moi.", "Jean de La Fontaine", "Le Chien", "Fables", "Livre I, fable 5 — Le Loup et le Chien", U.fables),
  q(46, "Le Loup reprit : « Que me faudra-t-il faire ? »", "Jean de La Fontaine", "Le Loup", "Fables", "Livre I, fable 5 — Le Loup et le Chien", U.fables),
  q(47, "Attaché ? dit le Loup : vous ne courez donc pas où vous voulez ?", "Jean de La Fontaine", "Le Loup", "Fables", "Livre I, fable 5 — Le Loup et le Chien", U.fables),
  q(48, "De tous vos repas je ne veux en aucune sorte.", "Jean de La Fontaine", "Le Loup", "Fables", "Livre I, fable 5 — Le Loup et le Chien", U.fables),
  q(49, "La raison du plus fort est toujours la meilleure.", "Jean de La Fontaine", "Narrateur", "Fables", "Livre I, fable 10 — Le Loup et l'Agneau", U.fables),
  q(50, "Qui te rend si hardi de troubler mon breuvage ?", "Jean de La Fontaine", "Le Loup", "Fables", "Livre I, fable 10 — Le Loup et l'Agneau", U.fables),
  q(51, "La nature envers vous me semble bien injuste.", "Jean de La Fontaine", "Le Chêne", "Fables", "Livre I, fable 22 — Le Chêne et le Roseau", U.fables),
  q(52, "Tout vous est aquilon, tout me semble zéphyr.", "Jean de La Fontaine", "Le Chêne", "Fables", "Livre I, fable 22 — Le Chêne et le Roseau", U.fables),
  q(53, "Je plie, et ne romps pas.", "Jean de La Fontaine", "Le Roseau", "Fables", "Livre I, fable 22 — Le Chêne et le Roseau", U.fables),
  q(54, "Mais attendons la fin.", "Jean de La Fontaine", "Le Roseau", "Fables", "Livre I, fable 22 — Le Chêne et le Roseau", U.fables),
  q(55, "L'arbre tient bon ; le Roseau plie.", "Jean de La Fontaine", "Narrateur", "Fables", "Livre I, fable 22 — Le Chêne et le Roseau", U.fables),
  q(56, "On a souvent besoin d'un plus petit que soi.", "Jean de La Fontaine", "Narrateur", "Fables", "Livre II, fable 11 — Le Lion et le Rat", U.fables),
  q(57, "Patience et longueur de temps font plus que force ni que rage.", "Jean de La Fontaine", "Narrateur", "Fables", "Livre II, fable 11 — Le Lion et le Rat", U.fables),
  q(58, "En toute chose il faut considérer la fin.", "Jean de La Fontaine", "Narrateur", "Fables", "Livre III, fable 5 — Le Renard et le Bouc", U.fables),
  q(59, "Elle accoucha d'une Souris.", "Jean de La Fontaine", "Narrateur", "Fables", "Livre V, fable 10 — La Montagne qui accouche", U.fables),
  q(60, "L'avarice perd tout en voulant tout gagner.", "Jean de La Fontaine", "Narrateur", "Fables", "Livre V, fable 13 — La Poule aux œufs d'or", U.fables),
  q(61, "Rien ne sert de courir ; il faut partir à point.", "Jean de La Fontaine", "Narrateur", "Fables", "Livre VI, fable 10 — Le Lièvre et la Tortue", U.fables),
  q(62, "Aide-toi, le Ciel t'aidera.", "Jean de La Fontaine", "Narrateur", "Fables", "Livre VI, fable 18 — Le Chartier embourbé", U.fables),
  q(63, "Un mal qui répand la terreur, mal que le Ciel en sa fureur inventa pour punir les crimes de la terre.", "Jean de La Fontaine", "Narrateur", "Fables", "Livre VII, fable 1 — Les Animaux malades de la peste", U.fables),
  q(64, "Ils ne mouraient pas tous, mais tous étaient frappés.", "Jean de La Fontaine", "Narrateur", "Fables", "Livre VII, fable 1 — Les Animaux malades de la peste", U.fables),
  q(65, "Selon que vous serez puissant ou misérable, les jugements de Cour vous rendront blanc ou noir.", "Jean de La Fontaine", "Narrateur", "Fables", "Livre VII, fable 1 — Les Animaux malades de la peste", U.fables),
  q(66, "Le monde est vieux, dit-on ; je le crois ; cependant il le faut amuser encor comme un enfant.", "Jean de La Fontaine", "Narrateur", "Fables", "Livre VIII, fable 4 — Le Pouvoir des Fables", U.fables),
  q(67, "Si Peau d'Âne m'était conté, j'y prendrais un plaisir extrême.", "Jean de La Fontaine", "Narrateur", "Fables", "Livre VIII, fable 4 — Le Pouvoir des Fables", U.fables),

  // --- La Bruyère ---
  q(68, "Il faut chercher seulement à penser et à parler juste, sans vouloir amener les autres à notre goût et à nos sentiments.", "Jean de La Bruyère", "Auteur", "Les Caractères", "Chapitre I — Des ouvrages de l'esprit", U.caracteres),
  q(69, "Un bon auteur, et qui écrit avec soin, éprouve souvent que l'expression qu'il cherchait depuis longtemps sans la connaître, et qu'il a enfin trouvée, est celle qui était la plus simple, la plus naturelle.", "Jean de La Bruyère", "Auteur", "Les Caractères", "Chapitre I — Des ouvrages de l'esprit", U.caracteres),

  // --- Molière ---
  q(70, "Je veux qu'on soit sincère, et qu'en homme d'honneur on ne lâche aucun mot qui ne parte du cœur.", "Molière", "Alceste", "Le Misanthrope", "Acte I, scène 1, vers 35-36", U.misanthrope),
  q(71, "La parfaite raison fuit toute extrémité, et veut que l'on soit sage avec sobriété.", "Molière", "Philinte", "Le Misanthrope", "Acte I, scène 1, vers 151-152", U.misanthrope),
];
