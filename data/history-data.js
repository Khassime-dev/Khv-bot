const h = (n, text, textFr, author, role, country, year, context, status = "VERIFIE") => ({
  id: "hist-" + String(n).padStart(3, "0"),
  text,
  textFr,
  author,
  role,
  country,
  year,
  context,
  status,
});

export const HISTORY_QUOTES = [
  // --- États-Unis ---
  h(1, "Government of the people, by the people, for the people, shall not perish from the earth.",
    "Le gouvernement du peuple, par le peuple, pour le peuple, ne disparaîtra pas de la surface de la terre.",
    "Abraham Lincoln", "Président des États-Unis", "États-Unis", 1863, "Discours de Gettysburg, 19 novembre 1863"),
  h(2, "We hold these truths to be self-evident, that all men are created equal.",
    "Nous tenons pour évident que tous les hommes sont créés égaux.",
    "Thomas Jefferson", "Rédacteur principal", "États-Unis", 1776, "Déclaration d'indépendance"),
  h(3, "The only thing we have to fear is fear itself.",
    "La seule chose dont nous devons avoir peur, c'est la peur elle-même.",
    "Franklin D. Roosevelt", "Président des États-Unis", "États-Unis", 1933, "Discours d'investiture, 4 mars 1933"),
  h(4, "Ask not what your country can do for you — ask what you can do for your country.",
    "Ne demandez pas ce que votre pays peut faire pour vous, demandez ce que vous pouvez faire pour votre pays.",
    "John F. Kennedy", "Président des États-Unis", "États-Unis", 1961, "Discours d'investiture, 20 janvier 1961"),
  h(5, "I have a dream that my four little children will one day live in a nation where they will not be judged by the color of their skin but by the content of their character.",
    "Je rêve que mes quatre jeunes enfants vivront un jour dans une nation où ils ne seront pas jugés sur la couleur de leur peau mais sur leur caractère.",
    "Martin Luther King Jr.", "Pasteur, leader des droits civiques", "États-Unis", 1963, "Marche sur Washington, 28 août 1963"),

  // --- Royaume-Uni ---
  h(6, "We shall never surrender.",
    "Nous ne nous rendrons jamais.",
    "Winston Churchill", "Premier ministre", "Royaume-Uni", 1940, "Discours à la Chambre des communes, 4 juin 1940"),
  h(7, "Never in the field of human conflict was so much owed by so many to so few.",
    "Jamais dans l'histoire des conflits humains, un si grand nombre d'hommes n'a dû autant à si peu d'entre eux.",
    "Winston Churchill", "Premier ministre", "Royaume-Uni", 1940, "Hommage aux pilotes de la RAF, 20 août 1940"),

  // --- Ghana ---
  h(8, "At long last, the battle has ended! And thus Ghana, your beloved country, is free forever!",
    "Enfin, le combat est terminé ! Et ainsi le Ghana, votre pays bien-aimé, est libre à jamais !",
    "Kwame Nkrumah", "Premier ministre, premier président du Ghana", "Ghana", 1957, "Proclamation de l'indépendance, 6 mars 1957"),

  // --- Afrique du Sud ---
  h(9, "I have cherished the ideal of a democratic and free society in which all persons live together in harmony and with equal opportunities. It is an ideal for which I am prepared to die.",
    "J'ai chéri l'idéal d'une société démocratique et libre où tous vivent ensemble dans l'harmonie et avec des chances égales. C'est un idéal pour lequel je suis prêt à mourir.",
    "Nelson Mandela", "Leader de l'ANC", "Afrique du Sud", 1964, "Procès de Rivonia, 20 avril 1964 (extrait condensé)"),
  h(10, "Never, never and never again shall it be that this beautiful land will again experience the oppression of one by another.",
    "Plus jamais, plus jamais, plus jamais cette belle terre ne connaîtra l'oppression des uns par les autres.",
    "Nelson Mandela", "Président d'Afrique du Sud", "Afrique du Sud", 1994, "Discours d'investiture, 10 mai 1994"),
  h(11, "Education is the most powerful weapon which you can use to change the world.",
    "L'éducation est l'arme la plus puissante que vous puissiez utiliser pour changer le monde.",
    "Nelson Mandela", "Ancien président", "Afrique du Sud", 2003, "Lancement de Mindset Network, Johannesburg, 16 juillet 2003"),

  // --- Guinée-Bissau / Cap-Vert ---
  h(12, "Mask no difficulties, tell no lies, claim no easy victories.",
    "Ne cachez aucune difficulté, ne dites aucun mensonge, ne proclamez aucune victoire facile.",
    "Amílcar Cabral", "Fondateur du PAIGC", "Guinée-Bissau / Cap-Vert", 1965, "Mots d'ordre de la lutte de libération"),

  // --- Inde ---
  h(13, "At the stroke of the midnight hour, when the world sleeps, India will awake to life and freedom.",
    "Au premier coup de minuit, tandis que le monde dort, l'Inde s'éveillera à la vie et à la liberté.",
    "Jawaharlal Nehru", "Premier Premier ministre de l'Inde", "Inde", 1947, "« Tryst with Destiny », 14 août 1947"),
  h(14, "Do or die.",
    "Agir ou mourir.",
    "Mahatma Gandhi", "Leader du mouvement d'indépendance", "Inde", 1942, "Discours « Quit India », 8 août 1942"),

  // --- Haïti ---
  h(15, "En me renversant, on n'a abattu à Saint-Domingue que le tronc de l'arbre de la liberté des noirs ; il repoussera par les racines, parce qu'elles sont nombreuses et profondes.",
    null,
    "Toussaint Louverture", "Chef de la révolution haïtienne", "Haïti", 1802, "Propos tenus lors de son arrestation, 1802"),

  // --- France ---
  h(16, "La flamme de la résistance française ne doit pas s'éteindre et ne s'éteindra pas.",
    null,
    "Charles de Gaulle", "Chef de la France libre", "France", 1940, "Appel du 18 juin 1940, BBC"),
  h(17, "Les hommes naissent et demeurent libres et égaux en droits.",
    null,
    "Assemblée nationale constituante", "Déclaration des droits de l'homme et du citoyen", "France", 1789, "Article premier, 26 août 1789"),

  // --- Sénégal ---
  h(18, "L'émotion est nègre comme la raison est hellène.",
    null,
    "Léopold Sédar Senghor", "Poète, premier président du Sénégal", "Sénégal", 1939, "Ce que l'homme noir apporte (formule à confirmer)", "A_VERIFIER"),

  // --- Burkina Faso ---
  h(19, "Il faut oser inventer l'avenir.",
    null,
    "Thomas Sankara", "Président du Burkina Faso", "Burkina Faso", 1985, "Formule attribuée à Sankara (formulation exacte à confirmer)", "A_VERIFIER"),

  // --- Congo ---
  h(20, "Nul Congolais digne de ce nom ne pourra jamais oublier que c'est par la lutte que l'indépendance a été conquise.",
    null,
    "Patrice Lumumba", "Premier Premier ministre du Congo", "RD Congo", 1960, "Discours du 30 juin 1960 (formulation à confirmer)", "A_VERIFIER"),
];
