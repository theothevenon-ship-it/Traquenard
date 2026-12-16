// % est remplacé par la contribution. Les phrases ne sont jamais interprétées comme du HTML.
export const stems = {
  sans: `Le Vatican a enfin trouvé comment remplir les églises. À la place de l’hostie, %.
Mon père est revenu du tabac après vingt ans. Il avait oublié %.
Dans ma famille, « je t’aime » se prononce « % ».
Au troisième rendez-vous, elle m’a montré sa cicatrice. Je lui ai montré %.
Le sexe, c’est comme le covoiturage. Le plus gênant, c’est %.
Notre couple est ouvert. Surtout depuis que %.
Pour sauver mon mariage, le psy nous a conseillé deux chambres et %.
J’étais prêt à tout pardonner. Et puis j’ai vu le nom du groupe WhatsApp. « % ».
Le prêtre m’a rendu mes dix balles en disant « % ».
Jésus a changé l’eau en vin. Mon beau-frère, lui, a changé la maison de mamie en %.
À la fin de la retraite spirituelle, chacun repart avec un galet et %.
J’ai arrêté de croire en Dieu le jour où j’ai vu le prix de %.
Au confessionnal, le curé a coupé son micro. Il voulait savoir %.
À droite, on a le sens de la famille. C’est pour ça qu’on embauche %.
À gauche, on partage tout sauf %.
Pour rester neutre, le centriste s’est assis sur %.
Le révolutionnaire a dit « on brûle tout », puis a mis de côté %.
Le meilleur argument contre le suffrage universel reste %.
La première victime de ma dictature sera %.
Les sondages donnent la gauche gagnante à condition de ne compter que %.
À 8 000 balles l’année, mon école de commerce m’a appris à dire « % » sans rire.
Mon diplôme me sert enfin depuis que %.
Ma boîte, c’est une grande famille. Mon patron baise %.
Le stage n’est pas payé, mais j’ai le droit de %.
Elle a brisé le plafond de verre. En dessous, il y avait %.
Mon patron a remplacé la prime de Noël par %.
La différence entre un gourou et un entrepreneur, c’est %.
À la question « Où vous voyez-vous dans cinq ans ? », j’ai répondu « % ».
Le capitalisme a gagné le jour où j’ai payé pour %.
À la banque on m’a demandé un garant. J’ai sorti %.
La vraie richesse, c’est de pouvoir dire « % » au téléphone.
Les invités ont compris qu’on était bourgeois quand maman a sorti %.
Mon oncle se dit parti de rien. « Rien », c’est le nom de %.
Au dîner, j’ai confondu le sommelier avec %. Il l’a pris pour un compliment.
Pour réduire mon empreinte carbone, j’ai arrêté de %.
L’influenceur a coupé la caméra pour la première fois au moment de %.
Cette vidéo sur le deuil est sponsorisée par %.
J’ai quitté les réseaux pour vivre l’instant présent. Le lien vers % est dans ma bio.
J’ai mis « intellectuel » sur mon profil. Depuis je dois faire semblant d’aimer %.
Ma thèse sur la solitude a été lue par %.
Le psy m’a demandé de dessiner mon père. J’ai dessiné %.
Le médecin a dit que ça passerait avec l’âge. Il parlait de %.
Le dentiste a arrêté de sourire quand je lui ai demandé %.
À la lecture du testament, le chien a hérité de %.
Papi voulait qu’on disperse ses cendres dans %. Mamie a dit « enfin ».
Sur la vidéo du mariage, on entend très distinctement « % » juste avant le oui.
Au repas de Noël, on laisse une chaise vide pour %.
Le premier mot du petit a été « % ». Son père a demandé le test.
Je sais que ma mère fouille dans mes affaires. Hier elle a repassé %.
Je croyais avoir touché le fond. Quelqu’un a frappé par en dessous pour demander %.
Il y a deux choses qu’on ne choisit pas. Sa famille et %.
Après deux heures de débat sur la fidélité, on a décidé de %.
Le vrai luxe au camping, c’est %.
J’ai perdu ma dignité, mais j’ai gardé le ticket de %.
Ma dernière garde à vue a commencé par « % ».
À la brocante, j’ai retrouvé mon cadeau de mariage avec une étiquette « % ».
Le seul aphrodisiaque qui marche encore à la maison, c’est %.
Sur mon lit de mort, j’aimerais pouvoir cocher « % ».
Je me suis inscrit à la salle pour une seule raison. %.
Si l’humanité disparaît demain, qu’on efface au moins %.`.split("\n"),
  pire: [
    "Le mot de passe du Wi-Fi de la maternité était « % ».",
    "Le parrain s’est approché du berceau et a murmuré « % ».",
    "Le micro du pilote est resté ouvert. « % »",
    "Le lâcher de colombes a été remplacé au dernier moment par %.",
    "Le tatoueur a relu le SMS. Trop tard. « % »",
    "En dessous de « satisfait ou remboursé », il y avait en tout petit « % ».",
  ],
  slogan: [
    "Notre maison de retraite. %",
    "La vasectomie en famille. %",
    "L’assurance vie qui %.",
    "Des préservatifs fabriqués à la main. %",
    "Notre école de commerce vous apprend enfin à %.",
  ],
  caption: [
    "La légende de cette photo de famille a été censurée. « % »",
    "La seule photo du dîner où tout a basculé. « % »",
    "Une minute avant la rupture. « % »",
  ],
  last: [
    "Le parachutiste a regardé son sac et a dit « % ».",
    "Dernière phrase du critique gastronomique. « % »",
    "Juste avant qu’on lui coupe le micro au mariage. « % »",
    "Le dernier mot du type qui a inventé le démineur. « % »",
  ],
  dialog: [
    "— Chéri, il faut qu’on parle. — %",
    "— Tu as pris une protection ? — %",
    "— Ça fait longtemps que tu vois ma femme ? — %",
    "— Tu me reconnais ? On était ensemble au lycée. — %",
  ],
  double: [
    "Je lui avais promis %1. Je suis rentré avec %2.",
    "À défaut de %1, le témoin a proposé %2.",
    "Le premier soir on a parlé de %1. Le lendemain, de %2.",
  ],
  film: [
    "Nouveau documentaire • « %, les dessous d’une industrie florissante ».",
    "La comédie romantique de l’année • « % ».",
    "Le dernier film interdit au festival de Cannes • « % ».",
  ],
  sms: [
    "Désolé pour hier. Je pensais vraiment que %.",
    "Maman, si tu vois les infos, sache que %.",
    "Chérie, avant d’ouvrir le coffre, rappelle-toi que %.",
    "Bonjour Monsieur, le message « % » ne vous était pas destiné.",
  ],
  sell: [
    "Un cercueil en multipropriété",
    "Une capote à fermeture éclair",
    "Un abonnement mensuel à la fidélité",
    "Un détecteur de mensonges pour repas de famille",
    "Des excuses de célébrité en kit",
    "Un cendrier pour nageur",
    "Une urne funéraire avec enceinte Bluetooth",
    "Un vibromasseur à pédales",
  ],
};
export const records = [
  [
    "Un billet de 20 $ imprimé sur un autocollant de banane. Prix aux enchères en 2021, en dollars ?",
    396000,
    "https://www.guinnessworldrecords.com/world-records/762603-most-expensive-error-note",
    "bank",
  ],
  [
    "Une seule plume de huia. Prix payé en mai 2024 en dollars néo-zélandais, frais inclus ?",
    46522,
    "https://www.guinnessworldrecords.com/world-records/94665-most-expensive-feather-sold-at-auction",
    "quill",
  ],
  [
    "Un fromage de Cabrales vendu le 25 août 2024. Combien d’euros ?",
    36000,
    "https://www.guinnessworldrecords.com/world-records/549138-most-expensive-cheese-sold-at-auction",
    "cheese",
  ],
  [
    "Le rot de Neville Sharp en 2021. Combien de décibels ?",
    112.4,
    "https://www.guinnessworldrecords.com/news/2026/3/whats-the-world-record-for-answering-your-most-googled-questions",
    "sound",
  ],
  [
    "Le hoquet de Charles Osborne a duré combien d’années ?",
    68,
    "https://www.guinnessworldrecords.com/news/2023/7/extreme-measures-person-with-68-year-attack-of-hiccups-took-to-try-and-stop-them-754877",
    "sound",
  ],
];
export const oddities = [
  [
    "Qu’avait-on collé sur le billet de 20 dollars vendu 396 000 $ en 2021 ?",
    "Une étiquette de banane",
    0,
    ["Un timbre à l’envers", "Un pansement", "Un ticket de métro"],
  ],
  [
    "Quel métier de bouche a produit le lot vendu 36 000 € à Cabrales en août 2024 ?",
    "Fromager",
    2,
    ["Charcutier", "Chocolatier", "Pâtissier"],
  ],
  [
    "Quel mal a poursuivi Charles Osborne pendant 68 ans ?",
    "Le hoquet",
    4,
    ["Une démangeaison", "Un acouphène", "Une crampe"],
  ],
  [
    "Quel bruit du corps a valu un record à Neville Sharp en 2021 ?",
    "Un rot",
    3,
    ["Un éternuement", "Un ronflement", "Un claquement de langue"],
  ],
  [
    "Qu’a vendu la maison Webb’s pour 46 522 dollars néo-zélandais en mai 2024 ?",
    "Une plume de huia",
    1,
    ["Un œuf de kiwi", "Une dent de requin", "Un poil de moustache"],
  ],
];
export const quips = `On aurait dû s’arrêter aux préliminaires.
Le talent, c’est comme une MST. Personne ici ne sait de qui il le tient.
Si le ridicule tuait, on aurait de la place pour danser.
La dignité est partie à pied. Elle habite loin.
Le premier qui dit « c’était pour rire » paie la thérapie de groupe.
Quelqu’un peut retourner la photo de mamie ?
Le pire, c’est qu’on vous confie des voitures.
Il y a des dimanches où même Dieu coupe les notifications.
C’est à ça qu’ont servi neuf mois de grossesse.
On espère que personne ici n’est donneur de sperme.
Le bon goût a pris un Uber avec ton ex.
Darwin vient d’annuler sa conférence.
Les chiens du quartier ont demandé qu’on arrête de les comparer à vous.
La honte, c’est plus sympa quand on est douze.
La morale a quitté la pièce. Elle a laissé son sac, elle va revenir.
On a beau mettre une nappe, ça reste une partouze de mauvaises idées.
Un ange passe. Il a l’air de chercher la sortie.
Les vaches regardent passer les trains. Nous, on a ça.
Il reste du dessert et très peu d’estime mutuelle.
Il y a des amitiés qui tiendraient mieux sans témoins.`.split("\n");
export const replies = [
  "un droit de cuissage en télétravail",
  "la pension alimentaire du labrador",
  "un échantillon gratuit de culpabilité",
  "un héritage en tickets resto",
  "le gode de secours du camping-car",
  "un cercueil avec vue sur mer",
  "la fidélité en leasing",
  "le compte OnlyFans du syndic",
  "un aller simple pour Lourdes",
  "le devis du divorce",
  "un séminaire sur la misère à Courchevel",
  "un mot d’excuse signé par Dieu",
];
