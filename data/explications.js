// ============================================
// EXPLICATIONS DES CITATIONS
// Structure : { [categorie]: { [id]: { contexte, concept, pourquoi, sens } } }
//
// Règle absolue : AUCUNE INVENTION.
// - histoire / livre : rédigées d'après le texte source lui-même (data/).
// - coran / hadith : renseigner UNIQUEMENT un contexte de révélation ou de
//   transmission connu et sourcé ; sinon laisser l'entrée vide (le bot répond
//   poliment) ou marquer status: "A_VERIFIER".
// - status: "A_VERIFIER" → le bot affiche « Explication non vérifiée ».
// ============================================

// Citation dont la référence exacte reste à confirmer (cf. data/history-data.js).
const aVerifier = (contexte, concept, pourquoi, sens) => ({
  contexte,
  concept,
  pourquoi,
  sens,
  status: "A_VERIFIER",
});

const exp = (contexte, concept, pourquoi, sens) => ({ contexte, concept, pourquoi, sens });

const EXPLICATIONS = {
  // ---------- HISTOIRE (20) ----------
  histoire: {
    "hist-001": exp(
      "Discours de Gettysburg, prononcé le 19 novembre 1863 à l'inauguration du cimetière des soldats tombés lors de la bataille de juillet 1863, en pleine guerre de Sécession. L'orateur principal du jour, Edward Everett, avait parlé deux heures ; Lincoln n'a prononcé que 272 mots.",
      "Définition de la démocratie représentative : le pouvoir émane du peuple et lui revient.",
      "Rappeler que la guerre se mène pour préserver l'Union et que le sacrifice des soldats doit aboutir à un pays plus libre, pas simplement à restaurer l'ordre d'avant-guerre.",
      "Un gouvernement légitime est celui où le peuple est à la fois la source et le bénéficiaire du pouvoir."
    ),
    "hist-002": exp(
      "Rédigée principalement par Thomas Jefferson en juin 1776, adoptée par le Congrès continental de Philadelphie le 4 juillet 1776, au début de la guerre d'indépendance américaine.",
      "Droit naturel : des droits inaliénables (vie, liberté, recherche du bonheur) précèdent et limitent l'État.",
      "Justifier la rupture avec la Grande-Bretagne devant l'opinion : si un gouvernement viole ces droits, le peuple a le droit de le remplacer.",
      "L'égalité des hommes est un principe évident qui s'impose à tout pouvoir."
    ),
    "hist-003": exp(
      "Discours d'investiture du 4 mars 1933, au plus fort de la Grande Dépression : environ un quart des Américains sont au chômage et des centaines de banques ont fait faillite.",
      "Le moral collectif est un facteur économique : la peur bloque la circulation de l'argent et des projets.",
      "Rassurer la nation et justifier des mesures exceptionnelles rapides contre la crise.",
      "C'est la peur elle-même qui paralyse le pays, plus que la crise."
    ),
    "hist-004": exp(
      "Discours d'investiture du 20 janvier 1961, en pleine Guerre froide, quelques mois après la révolution cubaine.",
      "Responsabilité civique : le citoyen est un contributeur, pas un consommateur de l'État.",
      "Mobiliser les Américains devant les défis du moment (espace, pauvreté, droits civiques) en inversant la question du rapport au pays.",
      "On doit se demander ce qu'on peut faire pour son pays, pas ce que le pays peut faire pour nous."
    ),
    "hist-005": exp(
      "Discours du 28 août 1963 pendant la Marche sur Washington pour l'emploi et la liberté, devant plus de 250 000 personnes rassemblées au Lincoln Memorial.",
      "Résistance non violente et égalité raciale : juger l'homme sur son caractère, pas sur la couleur de sa peau.",
      "Dénoncer la ségrégation et les discriminations, et pousser le Congrès à adopter les lois sur les droits civiques (1964).",
      "L'égalité réelle se mesure à la dignité de chacun, pas à son apparence."
    ),
    "hist-006": exp(
      "Déclaration à la Chambre des communes du 4 juin 1940, après l'évacuation de Dunkerque, alors que l'avancée allemande écrase la France.",
      "Résistance nationale : refuser une paix de compromis avec un régime totalitaire.",
      "Combattre tout défaitisme à l'intérieur du pays et donner aux Alliés et aux États-Unis la preuve que le Royaume-Uni continue le combat.",
      "Même encerclé, on se bat jusqu'au bout."
    ),
    "hist-007": exp(
      "Discours à la Chambre des communes du 20 août 1940, alors que la RAF repousse la Luftwaffe pendant la bataille d'Angleterre.",
      "Reconnaissance envers une minorité qui porte seul le poids d'un danger collectif.",
      "Rendre hommage aux pilotes de la RAF qui empêchent l'invasion alors que le pays est presque seul face à l'Allemagne.",
      "Toute une nation reste redevable à ceux qui la défendent en si petit nombre."
    ),
    "hist-008": exp(
      "Proclamation de l'indépendance du Gold Coast le 6 mars 1957 : le Ghana devient le premier État d'Afrique subsaharienne indépendant, sous la conduite de Kwame Nkrumah.",
      "Décolonisation et unité panafricaine.",
      "Marquer la fin de la domination britannique et ouvrir l'ère des indépendances africaines.",
      "Le Ghana ouvre la voie de la liberté à tout un continent."
    ),
    "hist-009": exp(
      "Le 20 avril 1964, à Johannesburg, Nelson Mandela conclut sa défense devant le tribunal de Rivonia : il encourt la peine de mort pour son rôle dans la lutte armée de l'ANC.",
      "Idéal de société démocratique et multiraciale, assumé jusqu'au sacrifice de soi.",
      "Justifier la décision de prendre les armes tout en affirmant qu'une société commune et juste reste possible en Afrique du Sud.",
      "La liberté vaut mieux que la vie, et elle doit être partagée par tous."
    ),
    "hist-010": exp(
      "Discours d'investiture du 10 mai 1994 : Nelson Mandela devient le premier président noir d'Afrique du Sud, après les premières élections multiraciales et la fin de l'apartheid.",
      "Réconciliation nationale : sortir de la vengeance pour construire une nation commune.",
      "Rassurer l'ensemble du pays et célébrer la fin définitive de l'oppression, sans retour en arrière.",
      "L'oppression d'un homme par un autre ne se reproduira plus jamais."
    ),
    "hist-011": exp(
      "Discours du 16 juillet 2003 à Johannesburg, au lancement de Mindset Network, une plateforme éducative.",
      "L'éducation comme levier de transformation sociale et personnelle.",
      "Insister sur l'école dans un pays encore marqué par les inégalités scolaires héritées de l'apartheid.",
      "Rien ne change le monde aussi puissamment que l'éducation."
    ),
    "hist-012": exp(
      "Mots d'ordre du PAIGC (Parti africain pour l'indépendance de la Guinée et du Cap-Vert) pendant la lutte de libération contre le Portugal, dans les années 1960.",
      "Honnêteté politique et lucidité stratégique dans un mouvement de libération.",
      "Exiger des militants qu'ils affrontent la réalité — difficultés, mensonges, victoires réelles — pour ne pas perdre le soutien du peuple.",
      "On ne gagne qu'en disant la vérité sur les difficultés comme sur les succès."
    ),
    "hist-013": exp(
      "Discours « Tryst with Destiny » prononcé dans la nuit du 14 au 15 août 1947, à la veille de l'indépendance de l'Inde et de la partition avec le Pakistan.",
      "Naissance d'une nation et promesse de justice sociale.",
      "Célébrer l'indépendance tout en rappelant aux Indiens leur devoir envers les millions de pauvres du pays.",
      "À minuit, un pays entier accède à la liberté — et à ses responsabilités."
    ),
    "hist-014": exp(
      "Discours du 8 août 1942 à Bombay, au lancement du mouvement « Quit India » contre la domination britannique.",
      "La désobéissance civile non violente comme recours ultime.",
      "Après l'échec de la mission Cripps, appeler à agir immédiatement plutôt que d'accepter la servitude.",
      "Il faut choisir : se battre pour la liberté ou la subir."
    ),
    "hist-015": exp(
      "Propos tenus en 1802 lors de l'arrestation de Toussaint Louverture par les troupes françaises du général Leclerc, envoyées rétablir l'esclavage ; il sera déporté en France où il meurt en 1803.",
      "L'irréversibilité des révolutions de liberté : l'esclavage aboli ne reviendra pas.",
      "Prévenir le vainqueur que la révolution haïtienne dépasse la personne de son chef.",
      "Détruire le chef n'anéantit pas l'idée de liberté, enracinée dans tout un peuple."
    ),
    "hist-016": exp(
      "Appel du 18 juin 1940, diffusé par la BBC alors que la France vient de demander l'armistice avec l'Allemagne nazie.",
      "Continuité de la nation et refus de la défaite.",
      "Rallier les Français à la France libre et affirmer que la guerre continue aux côtés des Alliés.",
      "La flamme de la résistance ne s'éteindra pas."
    ),
    "hist-017": exp(
      "Article premier de la Déclaration des droits de l'homme et du citoyen, adoptée par l'Assemblée nationale constituante le 26 août 1789, au début de la Révolution française.",
      "Universalité et inaliénabilité des droits humains.",
      "Fonder la légitimité du nouveau régime sur la nature humaine plutôt que sur la tradition monarchique.",
      "Tous les hommes naissent et demeurent égaux en droits."
    ),
    // Les trois citations ci-dessous sont marquées A_VERIFIER dans les données
    // (formulation exacte à confirmer) : le bot affichera « Explication non
    // vérifiée ». On ne livre que le cadre général, sans prétendre à la source.
    "hist-018": aVerifier(
      "Formule souvent attribuée à Léopold Sédar Senghor dans ses écrits sur la négritude (vers 1939) ; la référence exacte reste à confirmer.",
      "Débat sur l'identité culturelle : place de l'émotion et de la raison dans les civilisations.",
      "Senghor, fondateur du mouvement de la négritude, défendait la valeur de l'apport africain dans la civilisation universelle.",
      "L'émotion est présentée comme l'apport de l'Afrique, la raison comme celui de la Grèce — une formule à vérifier avant de la citer."
    ),
    "hist-019": aVerifier(
      "Formule attribuée à Thomas Sankara, président du Burkina Faso (1983-1987) ; la formulation exacte et la référence restent à confirmer.",
      "Rupture et audace politique : refuser l'héritage et inventer des solutions nouvelles.",
      "Sankara appelait son pays à ne pas copier les modèles étrangers mais à construire son propre avenir.",
      "Il faut avoir le courage de créer ce qui n'existe pas encore."
    ),
    "hist-020": aVerifier(
      "Parole attribuée à Patrice Lumumba, premier Premier ministre du Congo (RD Congo), autour de l'indépendance du 30 juin 1960 ; la formulation exacte est à confirmer.",
      "Mémoire de la lutte pour l'indépendance et unité nationale.",
      "Lumumba voulait rappeler que l'indépendance congolaise a été conquise par la lutte et doit être préservée.",
      "Un Congolais digne de ce nom n'oublie pas que la liberté s'est conquise."
    ),
  },

  // ---------- LIVRE (71) ----------
  livre: {
    // --- Voltaire, Candide ---
    "book-001": exp(
      "Dernière phrase du Candide (1759) : après tous les malheurs du voyage, le groupe s'installe près de Constantinople et cultifie un petit terrain.",
      "Réponse à l'optimisme de Pangloss : l'action concrète vaut mieux que la spéculation.",
      "Voltaire conclut son satire en préférant le travail modeste aux grandes théories sur le meilleur des mondes.",
      "Occupe-toi de ce que tu peux améliorer plutôt que de discourir."
    ),
    "book-002": exp(
      "Ouverture du Candide (1759) : portrait du jeune Candide, simple, honnête et naïf, élevé dans un château d'Allemagne.",
      "Le regard classique : l'apparence extérieure traduit le caractère.",
      "Poser d'emblée la naïveté du héros pour mieux l'opposer aux philosophes qu'il croisera ensuite.",
      "Son visage annonçait déjà la bonté de son âme."
    ),
    "book-003": exp(
      "Le précepteur Pangloss enseigne sa doctrine au jeune Candide au début du roman (1759).",
      "Optimisme métaphysique (inspiré de Leibniz) : tout est pour le mieux dans le meilleur des mondes possibles.",
      "Voltaire met en scène la thèse qu'il va démolir par la suite : les catastrophes qui suivent le démentent.",
      "Tout existe pour une raison et sert au meilleur ordre du monde."
    ),
    "book-004": exp(
      "Paroles d'un recruteur bulgare qui enrole de force Candide après que celui-ci a secouru un soldat (Candide, chapitre II).",
      "Solidarité humaine face à la déraison de la guerre.",
      "Ironie voltaire : ces mots de fraternité sont prononcés au moment même où le héros est spolié et réduit en servitude.",
      "Les hommes devraient s'entr'aider — dit pendant qu'on le dépouille."
    ),
    "book-005": exp(
      "Jacques, marchand anabaptiste hollandais, recueille Candide après le tremblement de terre de Lisbonne de 1755 (Candide, chapitre IV).",
      "Critique de la Providence : la cruauté des hommes vient des hommes, pas de Dieu.",
      "Opposer un homme simple et humain aux rois, philosophes et théologiens qui justifient les catastrophes.",
      "Dieu n'a pas donné aux hommes les armes de se détruire : ils se les sont fabriquées."
    ),
    "book-006": exp(
      "Pangloss, amoureux de la servante Cunégonde, explique à Candide ce qu'est l'amour (Candide, chapitre IV).",
      "L'amour comme principe vital, traité avec grandiloquence par le philosophe.",
      "Maintenir le comique : Pangloss parle du sentiment amoureux avec le jargon du meilleur des mondes.",
      "L'amour est le réconfort de tous les êtres sensibles."
    ),
    "book-007": exp(
      "À la fin du voyage, Candide et ses compagnons rencontrent un vieux Turc qui vit paisiblement avec sa famille en cultivant vingt acres de terre (Candide, chapitre XXX).",
      "Le travail et la vie simple comme remède aux grands maux du monde.",
      "Faire de ce sage musulman le vrai maître du roman, contre Pangloss et son optimisme.",
      "Le travail éloigne de nous trois grands maux : l'ennui, le vice et le besoin."
    ),
    "book-008": exp(
      "Martin, compagnon pessimiste de Candide, répond à celui-ci qui cherche encore une explication (Candide, chapitre XXX).",
      "Pessimisme pragmatique face à l'optimisme dogmatique.",
      "Conclure l'argument du roman : il faut agir malgré l'absence de réponse aux grandes questions.",
      "C'est en travaillant sans tout expliquer que la vie devient supportable."
    ),

    // --- Victor Hugo ---
    "book-009": exp(
      "Le Dernier Jour d'un condamné (1829), roman écrit à la première personne par un condamné à mort la veille de son exécution ; Hugo s'opposait alors à la peine de mort.",
      "Liberté intérieure : l'homme privé de tout reste maître de sa pensée.",
      "Émouvoir le lecteur pour faire abolir la peine de mort : même dans la cellule, la pensée reste libre.",
      "Tant que je peux penser ce que je veux, je suis libre."
    ),
    "book-010": exp(
      "Les Misérables (1862) : l'évêque Myriel raconte sa rencontre avec le roi Charles X, alors qu'il était simple évêque d'Amiens.",
      "Le mépris des conventions sociales face à la vraie grandeur.",
      "Caractériser Myriel : un homme humble qui mesure la valeur des gens à leur âme, pas à leur rang.",
      "Le roi voit un homme simple, l'homme simple voit un grand homme : chacun y gagne."
    ),
    "book-011": exp(
      "Préface des Misérables, signée à Hauteville-House en 1862, avant la publication du roman en trois volumes.",
      "Mission sociale de la littérature : dénoncer la misère pour la combattre.",
      "Justifier l'ampleur du roman par l'urgence de son sujet : l'ignorance et la misère comme sources de tous les maux.",
      "Tant qu'il y aura sur la terre ignorance et misère, ce livre restera utile."
    ),
    "book-012": exp(
      "Notre-Dame de Paris (1831), livre V : en 1482, l'archidiacre Claude Frollo regarde Notre-Dame et contemple la typographie face à l'architecture.",
      "La modernité qui remplace l'ancien monde : l'imprimé vainc la pierre.",
      "Frollo pressent la fin du monopole du clergé sur le savoir, thème central du roman.",
      "L'imprimerie tuera l'église comme maîtresse du savoir."
    ),
    "book-013": exp(
      "Même scène (Notre-Dame de Paris, livre V, chapitre II) : Frollo écrit « ANÁΓKH » sur un mur et prophétise.",
      "Vie des civilisations : chaque époque a son art dominant qui finit par mourir.",
      "Donner une forme mémorable à la thèse du roman : les hommes inventent mieux pour penser que pour bâtir.",
      "Le livre imprimé finira par supplanter la cathédrale."
    ),
    "book-014": exp(
      "Poème de Les Contemplations (1856), livre IV « Pauca meae » : Hugo se rend sur la tombe de sa fille Léopoldine, morte noyée en 1843 à Villequier.",
      "Le deuil et la promesse fidèle de revenir au souvenir de l'être aimé.",
      "Transformer la douleur en pèlerinage : chaque visite au tombeau est un retour vers elle.",
      "Demain, je viendrai te poser un bouquet sur la tombe."
    ),

    // --- Dumas ---
    "book-015": aVerifier(
      "Les Trois Mousquetaires (1844) : devise des mousquetaires d'Artagnan ; le chapitre exact est à confirmer (référence marquée à vérifier dans les données).",
      "Solidarité et dévouement mutuel entre les quatre compagnons.",
      "Exprimer l'idéal de l'amitié chevaleresque qui guide les personnages face à l'intrigue de Milady.",
      "Tous unis pour un seul, et chacun prêt à tout pour les autres."
    ),
    "book-016": exp(
      "Le Comte de Monte-Cristo (1844) : lettre d'Edmond Dantès à Maximien Morrel, au chapitre 117, alors qu'il s'apprête à disparaître après avoir accompli sa vengeance.",
      "La patience comme force, couronnée par l'espérance.",
      "Dantès conclut son parcours : la justice privée est faite, il transmet à ses amis la sérénité retrouvée.",
      "Toute la sagesse tient en deux mots : attendre et espérer."
    ),

    // --- Stendhal ---
    "book-017": exp(
      "Première phrase du Rouge et le Noir (1830), qui présente Verrières, petite ville de Franche-Comté fier de ses scieries.",
      "Le réalisme : la description précise du décor social ouvre le roman.",
      "Ancrer l'intrigue dans un lieu concret, avant d'y dérouler l'ambition de Julien Sorel.",
      "La ville est de toute jolie — entrée en matière réaliste du roman."
    ),

    // --- Saint-Exupéry ---
    "book-018": exp(
      "Le Petit Prince (1943), chapitre III : le narrateur, perdu dans le désert du Sahara avec son avion en panne, rencontre le petit prince qui lui demande de dessiner un mouton.",
      "L'imagination et l'amitié comme vraie direction de vie.",
      "Le narrateur mesure que les cartes et les chiffres ne servent à rien si on n'a personne pour qui aller.",
      "Droit devant soi, on ne va pas bien loin : il faut un lien pour avancer."
    ),
    "book-019": exp(
      "Le Petit Prince, chapitre IV : le narrateur a dessiné son serpent boa qui digère un éléphant ; les grandes personnes n'y voient qu'un chapeau et lui déconseillent d'abandonner la forêt.",
      "Deux regards du monde : l'imagination de l'enfant face à l'esprit utilitaire de l'adulte.",
      "Prévenir les enfants (et les anciens enfants) que les grands ne comprennent pas les dessins importants.",
      "Il faut être indulgent envers les grandes personnes qui ne voient pas au-delà des apparences."
    ),
    "book-020": exp(
      "Le Petit Prince, chapitre VII : il raconte les quatre-vingt-trois couchers de soleil de son minuscule planète et le mal du chagrin qui le faisait pleurer.",
      "La mélancolie et la tendresse comme manière de connaître le monde.",
      "Expliquer pourquoi il erre de planète en planète : il cherche à comprendre ce que signifient les larmes et le chagrin.",
      "Le chagrin a son pays, mystérieux et doux : le pays des larmes."
    ),
    "book-021": exp(
      "Le Petit Prince, chapitre X : sur une planète habitée par un roi qui gouverne seul sans avoir personne à commander.",
      "Auto-examen : juger autrui est facile, se connaître soi-même ne l'est pas.",
      "Révéler la contradiction du pouvoir total : tout commander et rester seul — satire de l'autorité.",
      "Il est bien plus difficile de se juger soi-même que de juger autrui."
    ),
    "book-022": exp(
      "Le Petit Prince, chapitre X : le roi explique sa manière de gouverner, jusqu'à commander au soleil de se coucher.",
      "Justice : exiger de chacun ce qui est réellement faisable.",
      "Montrer la raison d'un pouvoir qui se veut mesuré — et critiquer ceux qui exigent l'impossible d'autrui.",
      "Il faut exiger de chacun ce que chacun peut donner."
    ),
    "book-023": exp(
      "Le Petit Prince, chapitre XVII : le narrateur médite sur les grandes personnes après avoir vu un homme ivre sur une planète.",
      "L'esprit qui dérape en mensonge : la vanité du bel esprit.",
      "Excuser un peu les grandes personnes : leur fierté les pousse à exagérer et à mentir.",
      "Quand on veut faire de l'esprit, on ment un peu."
    ),

    // --- Flaubert ---
    "book-024": exp(
      "Madame Bovary (1857) : après le bal de la Vaubyessard, Emma revient à Tostes et prend conscience de la médiocrité de sa vie.",
      "L'imagination romantique qui dévore la réalité.",
      "Montrer le germe du drame : Emma veut à la fois la passion et le grand monde, et la vie réelle lui est insupportable.",
      "Elle souhaitait à la fois mourir et habiter Paris."
    ),
    "book-025": exp(
      "Madame Bovary, partie I, chapitre VI : description d'Emma adolescente à l'abbaye, avant son mariage.",
      "Le goût des extrêmes et des ruines : un romantisme déréglé.",
      "Caractériser Emma : elle n'aime pas ce qui est paisible, mais ce qui dépasse et trouble.",
      "Elle n'aimait la mer qu'à cause de ses tempêtes."
    ),

    // --- Zola ---
    "book-026": exp(
      "Germinal (1885), première partie, chapitre I : Étienne Lantier, chômeur, marche de nuit vers les corons de Montsou, dans le Nord minier.",
      "Le naturalisme : le décor social décrit avec précision avant les personnages.",
      "Plonger le lecteur dans la misère ouvrière avant de présenter les héros et la grève.",
      "Un homme seul marche sur la grande route, dans la nuit d'encre — la misère s'annonce."
    ),
    "book-027": exp(
      "Même début de Germinal : Étienne n'a ni travail ni gîte ; une seule idée occupe sa tête vide.",
      "La misère réduite aux besoins primaires.",
      "Montrer l'état de l'ouvrier avant la grève : la survie avant toute idée ou toute révolte.",
      "Il espérait seulement que le froid serait moins vif après le lever du jour."
    ),

    // --- Balzac ---
    "book-028": exp(
      "Le Père Goriot (1835) : Vautrin parle à Rastignac, étudiant ambitieux, au milieu de la société parisienne.",
      "Le réalisme social : la fortune cache presque toujours une exploitation.",
      "Tenter Rastignac de choisir la voie du pouvoir et de l'argent plutôt que celle de la vertu.",
      "Les grandes fortunes sans cause apparente sont des crimes oubliés parce qu faits proprement."
    ),
    "book-029": exp(
      "Dernière phrase du Père Goriot (1835) : Rastignac se place devant le cimetière du Père-Lachaise, face à Paris, après les funérailles de Goriot.",
      "L'entrée dans le monde : le duel entre l'ambition et la société parisienne.",
      "Rastignac accepte le combat social après avoir vu l'égoïsme qui a tué le vieux Goriot.",
      "À nous deux, maintenant, Paris !"
    ),

    // --- Baudelaire ---
    "book-030": exp(
      "Poème « Correspondances » de Spleen et Idéal, dans Les Fleurs du mal (1857), inspiré de la doctrine des correspondances de Swedenborg.",
      "Le symbolisme : la nature est un temple où tout se répond, des sens aux idées.",
      "Chercher les analogies profondes entre les choses matérielles et les pensées.",
      "La nature est un temple où de vivants pilotes échangent des messages."
    ),
    "book-031": exp(
      "Poème « Élévation », précédant « Correspondances » dans Spleen et Idéal (Les Fleurs du mal, 1857).",
      "L'élévation de l'âme au-dessus de la misère (spleen) vers la lumière.",
      "Prier l'ange de l'idéal d'emmener le poète vers les cieux sereins, loin de la nuit.",
      "Heureux celui qui peut s'envoler vers les champs lumineux et sereins."
    ),
    "book-032": exp(
      "Poème « Au lecteur », en préface des Fleurs du mal (1857), présentation du vice et de l'ennui.",
      "La banalité du mal chez l'homme : le péché ordinaire et l'ennui quotidien.",
      "Avouer que nous entretenons nos petits vices comme un mendient sa vermine.",
      "Nous nourrissons nos aimables remords comme les mendiants nourrissent leur vermine."
    ),
    "book-033": exp(
      "Même poème « Au lecteur » des Fleurs du mal (1857).",
      "Le vice comme force intérieure qui dissout la volonté.",
      "Décrire l'ennui, « savant chimiste », qui consume notre énergie sans qu'on s'en aperçoive.",
      "Le riche métal de notre volonté se vaporise dans le vice."
    ),

    // --- Maupassant ---
    "book-034": exp(
      "Le Horla (1887) : journal intime du personnage, entrée du 8 mai, alors qu'il vit paisiblement à la campagne.",
      "L'enracinement paysan et la raison face à la folie qui s'installe.",
      "Dernier moment de normalité avant que la terreur de l'être invisible ne prenne le dessus.",
      "Il aime cette terre parce qu'il y a ses racines — la raison tient encore."
    ),

    // --- Hugo, Hernani ---
    "book-035": exp(
      "Hernani (1830), tragédie romantique de Victor Hugo dont la création déclenche la bataille d'Hernani ; acte III, scène 4, Hernani face à Don Ruy Gómez qui le recherche.",
      "La liberté farouche du hors-la-loi qui ne peut vivre qu'en mouvement.",
      "Faire revendiquer au héros sa nature d'homme libre, hors des lois et des conventions.",
      "Je suis une force qui va, impossible à arrêter."
    ),
    "book-036": exp(
      "Hernani, acte III, scène 4 : le proscrit Hernani fuit et interroge le destin.",
      "L'errance du vagabond romantique, sans but fixe.",
      "Montrer l'angoisse qui se cache sous l'orgueil du personnage.",
      "Où vais-je ? je ne sais."
    ),
    "book-037": exp(
      "Hernani, acte III, scène 4 : Hernani décrit sa vie qui défile sans fin.",
      "La fatalité de la descente : la vie proscrite ne fait que dévaler.",
      "Exprimer le destin fatal du personnage, condamné au défi et à la chute.",
      "Je descends sans jamais m'arrêter."
    ),
    "book-038": exp(
      "Hernani, acte III, scène 4 : la voix intérieure commande au héros d'avancer.",
      "L'obéissance à une fatalité intérieure.",
      "Expliquer pourquoi Hernani ne peut s'arrêter : une voix plus forte que lui le pousse.",
      "Une voix me dit : Marche !"
    ),
    "book-039": aVerifier(
      "Parole d'Hernani, sauvage et vengeur, dans la tragédie de Victor Hugo (1830) ; la scène exacte est à confirmer — référence marquée à vérifier dans les données.",
      "Le caractère farouche et jaloux du héros proscrit.",
      "Menacer quiconque l'attaque : marque de sa fierté et de sa rage.",
      "Malheur à qui me touche !"
    ),
    "book-040": aVerifier(
      "Doña Sol s'adresse à Hernani, amoureuse du proscrit, dans la tragédie de Victor Hugo ; l'acte exact est à confirmer — référence marquée à vérifier dans les données.",
      "L'amour passionnel qui magnifie le bien-aimé en héros.",
      "Montrer que Doña Sol voit en Hernani un être noble et courageux, malgré sa condition de banni.",
      "Tu es mon lion superbe et généreux."
    ),

    // --- La Fontaine, Fables ---
    "book-041": exp(
      "Première fable du recueil (1668) : la cigale, ayant chanté tout l'été, se retrouve sans réserve quand la bise (l'hiver) arrive.",
      "La prévoyance de la fourmi opposée à l'insouciance de la cigale.",
      "Ouvrir le recueil par la leçon de sagesse la plus célèbre.",
      "Qui ne prévoit rien souffre de la faim en hiver."
    ),
    "book-042": exp(
      "Fin de « La Cigale et la Fourmi » (Livre I, fable 1) : la fourmi refuse de prêter et répond à la cigale.",
      "Refus de l'ingratitude : chacun assume les conséquences de ses choix.",
      "Conclure sans pitié pour montrer que l'insouciance a un prix.",
      "Tu chantais ? Eh bien, danse maintenant."
    ),
    "book-043": exp(
      "« Le Corbeau et le Renard » (Livre I, fable 2) : le corbeau laisse tomber son fromage en écoutant les flatteurs du renard.",
      "La flatterie comme arme de manipulation.",
      "Avertir le lecteur contre les compliments intéressés.",
      "Tout flatteur vit aux dépens de celui qui l'écoute."
    ),
    "book-044": exp(
      "« Le Loup et le Chien » (Livre I, fable 5) : un loup maigre rencontre un chien gras, bien nourri et bien logé.",
      "Liberté opposée à sécurité : le prix de la servitude bien nourrie.",
      "Mettre en balance le confort de la domestication et la liberté sauvage.",
      "Le loup n'avait que les os et la peau en voyant le chien."
    ),
    "book-045": exp(
      "Même fable : le chien décrit au loup sa vie facile, à table et au chaud.",
      "La domestication comme contrat : le pain en échange de la liberté.",
      "Tenter le loup de renoncer à son indépendance.",
      "Il ne tient qu'à toi d'être aussi gras que moi."
    ),
    "book-046": exp(
      "« Le Loup et le Chien » : le loup s'apprête à accepter la vie du chien et demande les conditions.",
      "La première concession qui ouvre la porte de la servitude.",
      "Montrer combien il est facile de tomber d'accord avec celui qui propose le confort.",
      "Que me faudra-t-il faire ?"
    ),
    "book-047": exp(
      "Même fable : quand le chien évoque sa chaîne, le loup s'étonne.",
      "La liberté comme bien absolu, premier critère du choix.",
      "Faire mesurer au sauvage ce que coûte réellement la vie apprivoisée.",
      "Attaché ? Tu ne coures donc pas où tu veux."
    ),
    "book-048": exp(
      "Fin de « Le Loup et le Chien » : le loup refuse finalement le contrat et repart dans la nuit.",
      "Le choix de la liberté plutôt que le confort.",
      "Conclure la fable en faveur de l'indépendance, même difficile.",
      "Je ne veux de tous vos repas en aucune sorte."
    ),
    "book-049": exp(
      "« Le Loup et l'Agneau » (Livre I, fable 10) : le loup accuse l'agneau de troubler son eau, alors que l'eau coule de lui vers le loup.",
      "La force qui se donne des raisons : l'injustice s'habille de droit.",
      "Dénoncer les prétextes que les puissants inventent pour opprimer les faibles.",
      "La raison du plus fort est toujours la meilleure."
    ),
    "book-050": exp(
      "Même fable : le loup passe d'un prétexte à l'autre avant de dévorer l'agneau.",
      "La tyrannie a toujours besoin d'un motif pour frapper.",
      "Montrer que la violence décide avant le jugement.",
      "Qui te rend si hardi de troubler mon breuvage ?"
    ),
    "book-051": exp(
      "« Le Chêne et le Roseau » (Livre I, fable 22) : un chêne robuste raille le roseau fragile.",
      "L'orgueil de la force durable face à la souplesse.",
      "Installer l'ironie dramatique avant la tempête qui va renverser le chêne.",
      "La nature envers vous, roseau, me semble bien injuste."
    ),
    "book-052": exp(
      "Même fable : le chêne traite le roseau de délicat et d'enfant.",
      "Le point de vue du fort, qui ignore le danger.",
      "Dépeindre l'aveuglement des puissants sur leur propre fragilité.",
      "Tout vous est aquilon, tout me semble zéphyr."
    ),
    "book-053": exp(
      "« Le Chêne et le Roseau » : le roseau répond au chêne avant la tempête.",
      "La souplesse comme stratégie de survie.",
      "Donner la thèse de la fable : céder pour ne pas casser.",
      "Je plie, et ne romps pas."
    ),
    "book-054": exp(
      "Même fable : le roseau propose d'attendre la fin pour juger.",
      "La sagesse patiente face à la présomption.",
      "Retarder le jugement : c'est l'épreuve qui décide, pas les apparences.",
      "Mais attendons la fin."
    ),
    "book-055": exp(
      "Fin de « Le Chêne et le Roseau » : la tempête abat le chêne tandis que le roseau survit.",
      "Renversement final : la force rocheuse cède, l'humble reste debout.",
      "Moralité de la fable : l'orgueil de la force est vain.",
      "L'arbre tient bon, le roseau plie — et il est encore là."
    ),
    "book-056": exp(
      "« Le Lion et le Rat » (Livre II, fable 11) : un rat échappe au lion, puis plus tard libère ce dernier pris dans un filet de chasseurs.",
      "La réciprocité des services entre forts et faibles.",
      "Montrer que le faible peut, un jour, sauver le fort.",
      "On a souvent besoin d'un plus petit que soi."
    ),
    "book-057": exp(
      "Moralité de « Le Lion et le Rat » (Livre II, fable 11).",
      "Le temps et la patience valent mieux que la violence brutale.",
      "Conclure sur l'efficacité lente mais sûre, face à la force qui se dépense en vain.",
      "Patience et longueur de temps font plus que force ni que rage."
    ),
    "book-058": exp(
      "« Le Renard et le Bouc » (Livre III, fable 5) : le renard et le bouc descendent boire dans un puits ; le renard monte d'abord sur le bouc, puis le laisse en bas pour s'en aller.",
      "Juger une action à son résultat, pas à ses discours.",
      "Avertir : les beaux mots cachent presque toujours un calcul.",
      "En toute chose il faut considérer la fin."
    ),
    "book-059": exp(
      "« La Montagne qui accouche » (Livre V, fable 10) : une souris annonce à tout le monde une montagne en travail ; elle accouche d'une souris.",
      "Le grand brite pour un résultat minable.",
      "Se moquer des rumeurs et des promesses gonflées.",
      "Elle accoucha d'une souris."
    ),
    "book-060": exp(
      "« La Poule aux œufs d'or » (Livre V, fable 13) : un paysan tue sa poule pour avoir tout l'or d'un seul coup et ne trouve que ses entrailles.",
      "L'avidité qui détruit la source même du gain.",
      "Prévenir contre l'impatience cupide.",
      "L'avarice perd tout en voulant tout gagner."
    ),
    "book-061": exp(
      "« Le Lièvre et la Tortue » (Livre VI, fable 10) : le lièvre, sûr de lui, dort en route et perd la course face à la tortue.",
      "La régularité et la méthode battent le talent supérieur.",
      "Montrer que le don sans sérieux est vain.",
      "Rien ne sert de courir ; il faut partir à point."
    ),
    "book-062": exp(
      "« Le Chartier embourbé » (Livre VI, fable 18) : un charretier coincé dans la boue appelle tous les saints, puis finit par remuer lui-même ses roues.",
      "L'effort personnel comme condition de l'aide divine.",
      "Se moquer de qui ne fait rien et espère tout du ciel.",
      "Aide-toi, le Ciel t'aidera."
    ),
    "book-063": exp(
      "« Les Animaux malades de la peste » (Livre VII, fable 1) : une peste décime les animaux ; l'âne conseille de sacrifier les pécheurs.",
      "Le bouc émissaire dans les sociétés en détresse.",
      "Ouvrir la fable par la gravité du mal pour préparer la satire de la cour.",
      "Un mal terrible inventé pour punir les crimes de la terre."
    ),
    "book-064": exp(
      "Même fable : le mal frappe partout, sans distinction de rang.",
      "L'universalité de la faute : tous ont des torts.",
      "Préparer le débat sur qui sacrifier : impossible de trouver un innocent.",
      "Ils ne mouraient pas tous, mais tous étaient frappés."
    ),
    "book-065": exp(
      "Moralité de « Les Animaux malades de la peste » : les singes jugent selon la naissance et le rang.",
      "Le deux poids, deux mesures de la justice des puissants.",
      "Dénoncer la partialité des cours et des jugements humains.",
      "Selon que vous serez puissant ou misérable, on vous rendra blanc ou noir."
    ),
    "book-066": exp(
      "« Le Pouvoir des Fables » (Livre VIII, fable 4) : face au singe roi égoïste, la souris argumente que les fables servent à dire la vérité.",
      "La fable comme miroir déguisé de la vérité.",
      "Légitimer l'art des fables : dire vrai en amusant, là où le raisonnement échoue.",
      "Le monde est vieux ; il faut encore l'amuser comme un enfant."
    ),
    "book-067": exp(
      "Même fable : la souris cite un conte populaire pour prouver que les histoires plaisent à tous.",
      "L'attrait universel des contes et des récits.",
      "Appuyer l'argument : même les esprits sérieux se laissent prendre aux histoires.",
      "Si Peau d'Âne m'était conté, j'y prendrais plaisir extrême."
    ),

    // --- La Bruyère ---
    "book-068": exp(
      "Les Caractères (1688), chapitre I « Des ouvrages de l'esprit ».",
      "Le jugement personnel désintéressé contre l'esprit de parti.",
      "Conseiller à l'écrivain de viser la justesse, sans prétendre convertir le monde à son propre goût.",
      "Cherche seulement à penser et à parler juste."
    ),
    "book-069": exp(
      "Même chapitre des Caractères de La Bruyère (1688).",
      "Le style naturel : l'art qui s'efface derrière la pensée.",
      "Définir le vrai mérite d'un écrivain : retrouver l'expression la plus simple, celle qu'on cherchait sans la connaître.",
      "La plus belle expression est souvent la plus simple et la plus naturelle."
    ),

    // --- Molière ---
    "book-070": exp(
      "Le Misanthrope (1666), acte I, scène 1 : Alceste répond à Philinte, qui défend la politesse et les usages sociaux.",
      "La sincérité absolue opposée au mensonge poli des conventions.",
      "Faire entendre l'idéal excessif d'Alceste, qui définit le misanthrope au premier degré.",
      "Il faut être sincère et ne dire jamais un mot qui ne vienne du cœur."
    ),
    "book-071": exp(
      "Le Misanthrope (1666), acte I, scène 1 : Philinte tempère la rigidité d'Alceste.",
      "La mesure et la bienséance : éviter les excès dans les jugements.",
      "Apporter le contrepoint raisonnable à l'intransigeance du misanthrope.",
      "La parfaite raison fuit toute extrémité : sois sage avec sobriété."
    ),
  },

  // ---------- CORAN ----------
  // Renseigner UNIQUEMENT un contexte de révélation connu et sourcé.
  // Toute autre entrée resterait vide : le bot répond poliment.
  coran: {},

  // ---------- HADITH ----------
  // Idem : contexte de transmission connu et sourcé uniquement.
  hadith: {},
};

export default EXPLICATIONS;
export { EXPLICATIONS };
