# Site public

Avis intégrés pendant la consultation seulement. Pas de Service Worker ni d’alerte sur écran verrouillé sur cette adresse. Les indications Web Push ci-dessous concernent le déploiement Node.

# Le standard

Un clic explicite demande la permission. Le navigateur enregistre public/sw.js, s’abonne avec la clé publique puis transmet l’abonnement au serveur. Les clés VAPID sont créées dans DATA au premier lancement. Conserver ce volume. La clé privée ne sort pas de la machine.

Le serveur accepte les fournisseurs configurés dans server.js, chiffre via web-push et retire les abonnements répondant 404 ou 410. Les avis comportent un identifiant unique, une date limite et une destination. La durée de transport est plafonnée à dix minutes. Le Service Worker réutilise le tag et retient les 100 derniers dans sa mémoire vive. Un clic ouvre Jouer, l’article ou la conversation. Une ancienne mission renvoie à l’affaire actuelle.

Consignes et DM utilisent un texte neutre sur écran verrouillé. La Gazette peut citer un nom déjà public. Les réussites alimentent tous les journaux. Les alertes publiques de résolution sont espacées d’au moins 22 minutes. Les autres brèves restent accessibles dans Gazette. Les avis privés, la reprise et la clôture suivent leur propre circuit. La sourdine conserve les badges. La pause générale suspend les nouveaux envois. Un envoi déjà en transit peut arriver.

Sans permission, le flux temps réel et les badges prennent le relais à l’ouverture. Aucun réveil garanti. Un échec transitoire ne déclenche pas de nouvelle tentative automatique. Un abonnement par siège. Le serveur ne reçoit pas d’accusé de lecture système.

## Essai à deux iPhone

1. Depuis Safari en HTTPS, Partager puis Sur l’écran d’accueil. Sur les appareils compatibles, lancer depuis l’icône, saisir le code et activer les alertes. [Référence WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/).
2. Vérifier la notification test. Verrouiller A, envoyer un message depuis B. Contrôler que le texte privé est absent. Toucher l’avis et vérifier le fil. Répéter avec une consigne puis une brève.
3. Couper les alertes, passer en mode Concentration, refuser la permission sur un autre appareil. Vérifier les badges au retour. Tester aussi la pause, le réseau mobile et le Wi-Fi.
4. Supprimer l’abonnement côté navigateur et vérifier la reprise après réactivation. Répéter le jour de la fête avant d’ouvrir la vraie table.

Statut local • signature et chiffrement vérifiés, arrivée injectée dans le Service Worker et appel dédupliqué à showNotification observés. Permission système refusée dans Chromium sans interface. Aucune réception distante ou sur écran verrouillé certifiée.
