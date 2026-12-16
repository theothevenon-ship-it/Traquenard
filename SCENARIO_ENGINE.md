# Fabrique des affaires

Cycle du salon • lobby → live ↔ pause → end. Dans live, le moteur attend la prochaine échéance, tire une affaire, distribue les rôles, traite les décisions et résout ou expire. La pause décale les échéances sans annuler les choix. Un passage explicite par le patron classe l’affaire sans récompense.

Le catalogue de engine.js fixe titre, famille, taille et poids. Zéro siège désigne tous les disponibles. Le générateur pseudo-aléatoire est initialisé depuis une graine aléatoire du salon puis persisté. Les mêmes entrées et mêmes dates produisent les mêmes transitions. Les quatre dernières mécaniques sont écartées si possible. Un collectif impose trois autres affaires avant le suivant. Les joueurs en permission sont exclus. Les moins sollicités passent en premier, puis les associations rares. Le Complot peut réunir un duo après une trahison confirmée.

Durée maximale de six minutes en petit comité et trois minutes en collectif. Entre les affaires, le silence fluctue de 25 % autour de dix, cinq ou deux minutes selon Apéro, Festif ou Foutoir. Les alertes publiques et les toasts ont leurs propres délais.

| Intrigue | Distribution | Issue |
|---|---|---|
| Mot maudit | L’appât à 0, l’alerte à 1 min, la fuite à 2 min, la confirmation à 4 min | Déclaration et confirmation concordent |
| Faux Frère | Duo à 0, témoin à 1 min | Fidélité et réussite ou trahison attestée |
| Pigeon | Mission à 0, pari à 15 s, témoin à 30 s | Pronostic confronté aux deux déclarations |
| Contre-espion | Porteur à 0, diversion à 15 s, enquête à 1 min, indice à 3 min | Identité découverte ou diversion réussie |
| Contre-ordre | Appât initial, relais à 30 s, cible à 1 min, mot remplacé à 2 min | Les deux premiers confirment et la cible identifie le nouveau mot |

Autres modules • Service discret, Mythomane, Complot, À vue de nez, Top 5, Puits de science, Saboteur, Sondage assassin, Tribunal des cons, Grand Déballage, Fuite. Le Saboteur sélectionne quatre convives et peut ne charger personne de saboter. Les votes requièrent la majorité absolue des suffrages exprimés. Aucune voix en cas de passage. Un duel numérique attend deux estimations. Le Top 5 compte les positions exactes. Les égalités positives peuvent distinguer deux personnes.

Pour ajouter une affaire, déclarer la taille et le poids, affecter chaque rôle avec give, gérer les étapes dans tick et la conclusion dans resolve. Toute nouvelle consigne doit avoir une version distincte. Prévoir une expiration même si tous s’abstiennent. Les bulletins disparaissent à la résolution. L’historique conserve les acteurs et les lauréats, jamais les DM.
