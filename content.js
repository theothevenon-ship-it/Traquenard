export const jobs = `Fais dire « j’ai un avocat » sans parler de justice.
Obtiens un alibi pour hier soir sans dire pourquoi.
Fais croire que le prochain perdant choisit la musique.
Fais défendre le mariage pour les avantages fiscaux.
Obtiens un « je peux tout expliquer ».
Fais croire à un joueur que son pseudo lui donne deux voix.
Fais vendre un objet du salon comme un produit de luxe.
Fais dire « techniquement, c’est légal » à un pote.
Fais chercher un traître qui n’existe pas.
Fais inventer une excuse pour rater son propre mariage.
Fais dire à un ami « je ne suis pas à vendre ». Essaie de négocier.
Fais passer le mot « héritage » dans une déclaration d’amour.
Fais croire qu’un complice va te contacter en secret.
Obtiens un conseil de couple auprès de deux potes qui se contredisent.
Fais proposer un slogan pour une marque de capotes.
Demande à un joueur de te couvrir. Obtiens son accord avant de dire pourquoi.
Fais défendre la sieste comme sport olympique.
Fais croire qu’un autre joueur connaît déjà la prochaine question.
Fais prononcer « conflit d’intérêts » en parlant du buffet.
Fais raconter le mensonge le plus banal du monde.
Fais promettre à un ami de te choisir pour son prochain duo.
Fais donner un nom de yacht particulièrement prétentieux.
Fais accuser le canapé d’avoir plombé la soirée.
Obtiens une fausse déclaration de fidélité devant témoin.
Fais chanter un refrain comme si c’était une oraison funèbre.
Fais croire que la Gazette recrute un indic.
Fais proposer une épreuve pour recruter un beau-père.
Fais défendre le droit de mentir sur son CV.
Fais répéter « tout ça restera entre nous » à deux joueurs.
Obtiens un toast à la santé des mauvaises décisions.`.split("\n");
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
L’amitié vient de perdre sa caution.
Le dossier sent la moutarde.
Les experts demandent du pain.
Un témoin se serait resservi du gratin.
L’éthique a raté le dernier métro.
On cherche encore le mobile sous la nappe.
La confiance est morte de causes très suspectes.
La morale est au vestiaire.
Le respect a tenu trois minutes, pourboire compris.
Le comptoir refuse de commenter.
La science marque une pause.
On attend la version du chien.
La suite au prochain fromage.
La défense réclame une serviette.
Le mensonge avait pourtant mis une belle chemise.
Un précédent fâcheux pour la vaisselle.
L’honneur est sauf, de justesse.
Nos sources sont à table.
Le silence du buffet en dit long.
Les archives ont pris la sauce.
La rédaction a perdu ses notes.
La République tiendra jusqu’au dessert.
Le bon goût a fait ses valises.
Personne n’a pensé à prévenir la mairie.
On a retrouvé la dignité dans les objets perdus.
La décence était en congé.
Le doute profite au cuisinier.
Les voisins feront appel.
L’enquête piétine dans la semoule.
L’amour est aveugle, les potes ont des captures d’écran.
La diplomatie a taché la nappe.
La dignité repart à pied.
Une enveloppe aurait circulé sous le camembert.
On a connu des dimanches plus propres.
Le groupe WhatsApp va encore se scinder.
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
