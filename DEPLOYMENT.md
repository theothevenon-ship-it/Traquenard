# Variante hébergée

Après npm ci, exécuter `npm run worker -- /tmp/traquenard-worker.mjs` pour produire le module ESM avec les ressources publiques. Associer une base D1 nommée DB et la table décrite dans ARCHITECTURE.md. Ne jamais embarquer de données de salon. Le laboratoire reste sur Node.

# Mettre la table en ligne

Un petit serveur Linux existant ou loué avec disque persistant, Node 24 et Caddy suffit pour essayer une table. Prévoir un nom DNS, les ports publics 80 et 443 pour Caddy et les connexions HTTPS sortantes pour le push. Aucune API payante requise. Un hébergement statique ou une instance mise en veille interromprait les échéances.

Exemple à adapter pour Debian, avec Node dans /usr/bin, compte système non privilégié traquenard, dépôt dans /opt/traquenard et répertoire /var/lib/traquenard accessible uniquement à ce compte. Installer les paquets du projet avec `npm ci --omit=dev --ignore-scripts`. Remplacer les domaines et le contact ci-dessous.

Fichier /etc/systemd/system/traquenard.service

```ini
[Unit]
Description=Traquenard
After=network.target

[Service]
User=traquenard
WorkingDirectory=/opt/traquenard
Environment=NODE_ENV=production
Environment=ORIGIN=https://jeu.example.org
Environment=CONTACT=mailto:contact@example.org
Environment=DATA=/var/lib/traquenard
Environment=HOST=127.0.0.1
Environment=PORT=3000
ExecStart=/usr/bin/node server.js
Restart=on-failure
UMask=0077
NoNewPrivileges=true

[Install]
WantedBy=multi-user.target
```

Bloc dans /etc/caddy/Caddyfile

```
jeu.example.org {
    reverse_proxy 127.0.0.1:3000 {
        flush_interval -1
    }
}
```

Charger la configuration avec systemctl daemon-reload, systemctl enable --now traquenard puis systemctl reload caddy sur une installation active. Vérifier le certificat, les flux /events et le QR depuis un autre réseau. Conserver une seule instance. Ne jamais publier le répertoire DATA ni activer le laboratoire sur Internet. Éviter les journaux contenant les liens d’invitation ou les cookies.

Avant le 31, répéter sur deux téléphones puis douze, y compris les procédures de NOTIFICATIONS.md. À la fin, exporter les casiers puis demander au patron de supprimer la table. Si le siège du patron est perdu, arrêter le service et retirer le volume dédié après vérification de son contenu. Cela efface tous les salons du volume et impose de renouveler les abonnements si les clés changent.

La configuration distante proposée reste à tester sur l’hébergeur retenu. Aucun domaine ou serveur public n’a été provisionné.
