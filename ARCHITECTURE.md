# Une table, un arbitre

Un processus Node 24, un instantané JSON par salon dans SQLite. Le navigateur envoie ses choix par POST et reçoit des vues individuelles via EventSource. Les écritures synchrones sont sérialisées. La session opaque correspond à un joueur et à un salon. Aucun annuaire global.

Le salon agrège participants, horloge, intrigue active, historique des rapports, articles et messages. Le joueur porte ses préférences, son abonnement, ses avis et son casier. Les bulletins et consignes sont internes au moteur. Une seule affaire à la fois protège les conversations en cours. Les projections reconstruisent les seules actions autorisées.
