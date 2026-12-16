# TRAQUENARD
**Une belle soirée entre ordures.** • Alpha 1 • 31 décembre 2026

Une PWA en français pour 3 à 12 adultes. Un convive crée la table, les autres entrent par code ou QR. Le téléphone distribue des consignes. Le reste se passe dans la pièce.

<img src="docs/home.png" width="270" alt="Accueil sur Chromium mobile"> <img src="docs/setup.png" width="270" alt="Création et douze avatars">

## Ouvrir le comptoir

Node 24 et npm, depuis la racine du dépôt.

```sh
npm ci
npm start
```

Ouvrir http://localhost:3000. Pour essayer seul, lancer à la place `npm run lab` sous Linux ou macOS et ouvrir le lien privé du terminal. Choisir **12 zigotos**, une mécanique, **Forcer**, puis ouvrir le siège. Le laboratoire doit rester local.

Sur iPhone, installer d’abord depuis Safari puis rejoindre depuis l’icône avec le code. Pour des téléphones distants, lire [Déploiement](DEPLOYMENT.md). Aucun hébergement public n’est fourni par le dépôt. La réception des alertes sur écran verrouillé reste à valider.

## Ce qui tourne

- 16 mécaniques dont cinq intrigues à plusieurs étapes, 30 missions, 60 questions et trois classements.
- Choix privé, duo, jury, confirmation, estimation, trahison, rapprochement et sabotage éventuel.
- Quatre rubriques, douze illustrations de profil, conversation individuelle, Gazette et carte PNG.
- Sauvegarde SQLite et reconnexion automatique sur le même navigateur. Un appareil garde un siège actif. Ne pas effacer ses cookies.
- Web Push VAPID, repli sur les avis dans l’application. La partie nécessite le réseau.

## Dossier de la rédaction

[Règles](GAME_DESIGN.md) · [Moteur](SCENARIO_ENGINE.md) · [Architecture](ARCHITECTURE.md) · [Notifications](NOTIFICATIONS.md) · [Recette](TESTING.md) · [Illustrations](ART_DIRECTION.md) · [Écriture et sources](CONTENT_GUIDELINES.md) · [Limites et suite](ROADMAP.md) · [Journal](CHANGELOG.md)

## Répétition solo

[Tester en solo](https://traquenard.theothevenon.chatgpt.site/?solo=1) ou choisir « Tester en solo » à l’accueil. Les onze convives fictifs répondent automatiquement. Les répliques des DM sont prédéfinies. Le temps avance manuellement ou lors d’une réponse. Utiliser « Avancer d’une minute » deux fois pour le Contre-ordre. Le sélecteur permet de changer de mécanique. La simulation utilise le moteur dans le navigateur, reste dans la session de l’onglet et ne touche à aucun salon multijoueur.
