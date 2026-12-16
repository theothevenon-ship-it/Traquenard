# Deux modes de déploiement

Le site public utilise hosting/worker.js et la table D1 salons(code TEXT PRIMARY KEY, body TEXT NOT NULL, rev INTEGER NOT NULL). L’écriture conditionnelle sur rev réessaie en cas de concurrence. Le jeton de siège reste dans localStorage. La page interroge /game toutes les 2,2 secondes en activité. Les requêtes font avancer l’horloge des événements. Le serveur conserve au plus 500 DM par table. Le jeu solo vit dans sessionStorage.

Les deux serveurs partagent actions.js pour les permissions et party.js pour le déroulement. Le détail suivant décrit la version Node.

# Une table, un arbitre

Un processus Node 24, un instantané JSON par salon dans SQLite. Le navigateur envoie ses choix par POST et reçoit des vues individuelles via EventSource. Les écritures synchrones sont sérialisées. La session opaque correspond à un joueur et à un salon. Aucun annuaire global.

Le salon agrège participants, horloge, intrigue active, historique des rapports, articles et messages. Le joueur porte ses préférences, son abonnement, ses avis et son casier. Les bulletins et consignes sont internes au moteur. Une manche et une mission clandestine peuvent coexister. Les projections reconstruisent les seules actions autorisées.

## Frontières

- room.js gère les sièges, les avis et les messages. Un cookie HttpOnly SameSite=Lax de 48 heures contient un jeton aléatoire. Le code de salon n’accorde aucun contrôle sur un siège existant.
- server.js traite les POST JSON de même origine, associe le cookie au salon et vérifie le patron. Un flux SSE par client reçoit sa projection après sauvegarde. Le serveur renvoie un état complet à la reconnexion. Le serveur arbitre les échéances. Le Réflexe mesure localement le délai entre signal et geste pour neutraliser la latence. Un client modifié pourrait tricher.
- engine.js conserve les rôles et les bulletins dans l’instance active. Les réponses portent l’identifiant de l’affaire et la version de la consigne. Les doubles votes sont rejetés, les répétitions de nonce DM ignorées. Les consignes inconnues et corrigés ne figurent pas dans la vue d’un tiers.
- Les messages sont limités à 400 caractères et cinq par dix secondes par expéditeur. Le salon conserve les 3 000 derniers messages et 100 derniers avis par siège. Les deux correspondants peuvent lire leur historique après blocage. Aucun chiffrement de bout en bout. L’administrateur de la machine peut lire SQLite. Les bulletins sont anonymes pour les joueurs, y compris le patron.
- Le serveur utilise un volume privé data. Pas de cluster, de réplication ou de file de livraison garantie. Modèle destiné à une soirée entre amis. Ne pas ouvrir un service public à grande échelle sans quotas supplémentaires et politique de conservation.

Le patron peut effacer la partie par Réglages. Cela supprime la ligne active et ferme les flux. Les exports déjà téléchargés, journaux de stockage et sauvegardes éventuelles restent hors de ce mécanisme.
