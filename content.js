export const jobs = `Fais dire « saucisson » sans parler de viande.
Obtiens un compliment sur un objet parfaitement banal.
Fais raconter à quelqu’un son pire trajet en train.
Fais fredonner un générique sans le chanter toi-même.
Glisse « sous réserve de validation » dans trois conversations.
Fais baptiser une chaise par deux convives.
Obtiens une imitation de GPS en panne.
Fais débattre deux personnes du pluriel de « croque-monsieur ».
Obtiens une poignée de main pour un accord imaginaire.
Fais élire le plus beau verre de la pièce.
Fais raconter un souvenir de cantine.
Fais croire que le jeu récompense les rimes.
Place « mon notaire est formel » sans faire rire.
Obtiens une définition très sérieuse du mot « bidule ».
Fais acclamer la personne qui a apporté le pain.
Fais siffler les trois premières notes d’un hymne.
Fais adopter un accent de commentateur sportif à un ami.
Obtiens un slogan pour la nappe.
Fais prononcer « ornithorynque » sans dire « canard ».
Fais proposer un prénom à une plante imaginaire.
Obtiens une recette qui ne comporte que deux ingrédients.
Fais défendre le port des chaussons en soirée.
Fais dessiner une moustache dans les airs à quelqu’un.
Obtiens deux avis opposés sur les rideaux.
Fais applaudir une entrée dans la pièce.
Fais dire « excellente question » à un convive.
Fais inventer une devise au canapé.
Fais comparer deux biscuits comme de grands crus.
Fais raconter un rêve de métier d’enfance.
Obtiens un toast solennel à la santé des absents.`.split("\n");
export const words = [
  "saucisson",
  "chaussette",
  "cornichon",
  "moustache",
  "tracteur",
  "pamplemousse",
  "bigoudi",
  "tabouret",
];
export const polls = [
  "Qui vendrait ses amis pour un kebab ?",
  "Qui ferait le pire espion ?",
  "Qui devrait présider le syndicat des tire-au-flanc ?",
  "Qui te semble suspect depuis le fromage ?",
  "Qui négocierait le prix d’un cadeau ?",
  "Qui pourrait vendre une échelle à un ascenseur ?",
];
export const tails = `Le parquet grince.
Le bon sens a quitté la table.
Aucun meuble ne souhaite témoigner.
La préfecture recommande le calme.
Le dossier sent la moutarde.
Les experts demandent du pain.
Un témoin se serait resservi du gratin.
L’éthique a raté le dernier métro.
On cherche encore le mobile sous la nappe.
La direction plaide la digestion.
La morale est au vestiaire.
Un huissier aurait pouffé.
Le comptoir refuse de commenter.
La science marque une pause.
On attend la version du chien.
La suite au prochain fromage.
La défense réclame une serviette.
Le ministre dément avoir ri.
Un précédent fâcheux pour la vaisselle.
L’honneur est sauf, de justesse.
Nos sources sont à table.
Le silence du buffet en dit long.
Les archives ont pris la sauce.
La rédaction a perdu ses notes.
La République tiendra jusqu’au dessert.
Le bon goût a fait ses valises.
Personne n’a pensé à prévenir la mairie.
Une cellule de crise cherche une chaise.
La décence était en congé.
Le doute profite au cuisinier.
Les voisins feront appel.
L’enquête piétine dans la semoule.
Le comité des fêtes se désolidarise.
La diplomatie a taché la nappe.
La dignité repart à pied.
Une enveloppe aurait circulé sous le camembert.
On a connu des dimanches plus propres.
La commission se réunira devant l’évier.
Le mobilier reste partagé.
La police des bonnes manières manque d’effectifs.
Le chef de salle demande l’asile.
Une fourchette a tout vu.
Le scandale est servi tiède.
La version officielle tient sur un dessous de verre.
Un souffle d’indignation a refroidi la soupe.
La maison offre le démenti.
Un ange passe et ressort aussitôt.
Le comité de soutien tient dans un dé à coudre.
La vérité sortira du lave-vaisselle.
Les faits sont têtus. Les convives aussi.`.split("\n");
const planets = "Mercure Vénus Terre Mars Jupiter Saturne Uranus Neptune".split(
  " ",
);
const nasa = "https://science.nasa.gov/";
export const quiz = [
  ...planets.map((a, i) => [
    "Quelle planète occupe la place n° " + (i + 1) + " en partant du Soleil ?",
    a,
    nasa + "solar-system/planets/",
  ]),
  ...[2440, 6052, 6371, 3390, 69911, 58232, 25362, 24622].map((a, i) => [
    "Rayon moyen en km, au plus près • " + planets[i],
    a,
    nasa + "resource/solar-system-sizes/",
  ]),
  ..."H He Li Be B C N O F Ne Na Mg Al Si P S Cl"
    .split(" ")
    .map((s, i) => [
      "Quel numéro atomique porte le symbole " + s + " ?",
      i + 1,
      "https://pubchem.ncbi.nlm.nih.gov/ptable/atomic-weight/",
    ]),
  ..."Uruguay Italie Italie Uruguay RFA Brésil Brésil Angleterre Brésil RFA Argentine Italie Argentine RFA Brésil France Brésil Italie Espagne Allemagne France Argentine"
    .split(" ")
    .map((a, i) => [
      "Qui a remporté le Mondial masculin de foot en " +
        (1930 + i * 4 + (i >= 3 ? 8 : 0)) +
        " ?",
      a,
      "https://www.rsssf.org/tablesw/worldcup.html",
    ]),
];
const oscars = "https://www.oscars.org/oscars/ceremonies/1998";
for (const [prize, film] of [
  ["la meilleure chanson originale (My Heart Will Go On)", "Titanic"],
  ["le meilleur maquillage", "Men in Black"],
  ["le meilleur scénario adapté", "L.A. Confidential"],
  ["le meilleur scénario original", "Good Will Hunting"],
  ["la meilleure musique de comédie ou comédie musicale", "The Full Monty"],
])
  quiz.push(["Oscars 1998 • quel film remporte " + prize + " ?", film, oscars]);
export const ranks = [
  [
    "Les cinq plus grandes planètes par rayon, de la plus grande à la plus petite.",
    ["Jupiter", "Saturne", "Uranus", "Neptune", "Terre"],
    planets,
    nasa + "resource/solar-system-sizes/",
  ],
  [
    "Les cinq planètes les plus proches du Soleil, dans l’ordre.",
    planets.slice(0, 5),
    planets,
    nasa + "solar-system/planets/",
  ],
  [
    "Les cinq plus petits numéros atomiques, dans l’ordre.",
    ["H", "He", "Li", "Be", "B"],
    ["H", "O", "N", "He", "Li", "Be", "B", "C"],
    "https://pubchem.ncbi.nlm.nih.gov/ptable/atomic-weight/",
  ],
];
