# Recette Alpha 2

Après npm ci, exécuter npm test. Avec Chromium Playwright installé et npm start actif, enchaîner npm run e2e et npm run mobile.

- 30 tests Node réussis. En six heures simulées à douze, 61 tirages dont 21 jeux, 12 culture, 10 créations, 12 missions et 6 combines. Sur 1 000 tirages à résolution immédiate, 588 ont mobilisé les douze sièges. Les deux mesures sont synthétiques.
- Douze contextes Chromium indépendants, brouillon conservé pendant un DM, onze choix par auteur et résultats. En solo tactile 390 × 844, soumission, retour au Top 5, Réflexe et faux départ. Aucun iPhone physique testé.
- Worker assemblé avec une base SQLite de test, douze inscriptions, douze contributions et votes, projection des DM et suppression. Le laboratoire permet de modifier les cinq poids et de consulter les tirages.

# Recette de l’Alpha 1

Avec Node 24, depuis une installation npm ci.

```sh
npm test
npx playwright install chromium
npm start
```

Dans un autre terminal, lancer `npm run e2e` puis `node tests/push.js`. Les scripts acceptent CHROME pour le chemin d’un binaire et URL pour une origine de test sans barre finale. Ne pas cibler une soirée réelle. Les captures temporaires du parcours navigateur vont dans /tmp.

## Résultats locaux

- 22 tests Node réussis. Chaque mécanique a une résolution et une expiration. Contrôles supplémentaires sur les doubles votes, les secrets, les réconciliations, le chiffrement VAPID, les DM, les permissions et les salons.
- Six heures simulées en Festif, graine 42, douze robots, réponses au pas d’une minute avec des interruptions. 57 affaires, 17 à 18 participations et 32 à 34 avis pouvant déclencher un push par personne, hors DM. Ces compteurs ne mesurent ni la livraison ni le temps passé devant l’écran.
- Test HTTP avec 12 cookies, redémarrage pendant la pause, restauration SQLite, vote concurrent, répétition rejetée et seconde simulation en laboratoire.
- Playwright avec Chromium 158 sans interface graphique via CHROME. Douze contextes indépendants de 320 et 390 px, entrée par lien, présence du QR, message, rechargement, coupure réseau et récupération, démarrage, pause, reprise, bilan, téléchargement PNG, Gazette et suppression. Contrôle visuel des captures. Le QR n’a pas été scanné matériellement.
- Injection CDP du même événement deux fois. Une demande d’affichage, zéro notification visible. Voir NOTIFICATIONS.md. Aucun test matériel Safari, iOS ou Android.
- Installation propre hors ligne avec les dépendances de production. Vérification du démarrage, cookie Secure, police et refus du laboratoire même avec LAB=1. npm audit --omit=dev n’a signalé aucune vulnérabilité lors du contrôle. Aucun audit externe.

## Laboratoire

Lancer npm run lab dans un environnement local dédié. Ne jamais partager le lien à fragment secret. Créer douze robots, forcer une situation, avancer de quelques minutes, changer de siège et ouvrir le jeu dans un autre onglet. Recharger cet onglet après un changement de siège car les cookies sont communs. Le panneau affiche la projection du siège, l’état de l’affaire et l’historique. Répondre remplit les choix encore ouverts. Pour choisir une branche précise, jouer depuis le siège avant les robots. Cocher Robots puis avancer de 360 minutes pour examiner la Gazette et clôturer pour consulter les casiers. Les robots utilisent des réponses programmées. Leur comportement ne prédit pas celui des invités.

Le test solo parcourt les 16 affaires à dix reprises, vérifie le rôle de traître, les réponses fictives, la reprise et la clôture. L'ensemble compte désormais 23 tests Node.
