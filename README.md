# Power Coffee

Application de fidélité pour un coffee shop. La caisse, la gestion et la consultation client utilisent la même API Node.js et la même base SQLite. Aucune dépendance npm à installer. Utiliser Node.js 24.

## Démarrage local

Dans le dépôt cloné, avec Bash, choisir un mot de passe de 12 à 128 caractères au premier lancement.

```bash
read -rsp "Mot de passe admin : " ADMIN_PASSWORD
echo
ADMIN_PASSWORD="$ADMIN_PASSWORD" npm start
```

Ouvrir http://127.0.0.1:3000 et se connecter avec **admin**. Aux lancements suivants, exécuter simplement `npm start`. La variable ADMIN_PASSWORD initialise uniquement une base neuve. Ouvrir directement index.html ou utiliser un hébergement statique ne lance pas le serveur.

1. Dans Gestion, régler le seuil Café avant le premier client (10 par défaut). Ajouter les autres boissons et les comptes de caisse. Les objectifs déjà utilisés sont fixes.
2. Créer un client avec un pseudonyme. Sa carte Café est automatique. Ajouter une carte par boisson choisie.
3. Enregistrer chaque achat puis confirmer la remise du cadeau. Une carte pleine doit être échangée avant le prochain achat. Une annulation inverse la dernière opération et laisse une trace.
4. Actualiser pour voir les changements des autres caisses. Les opérations sur un ancien solde sont refusées.
5. Le lien personnel donne accès aux soldes en lecture seule. Le remplacer pour invalider l'ancien. Un lien localhost fonctionne uniquement sur la machine du serveur.

## Exploitation

Pour plusieurs appareils, utiliser une instance commune avec une adresse HTTPS accessible, un reverse proxy, SECURE_COOKIE=1 et un volume persistant. HOST et PORT valent par défaut 127.0.0.1 et 3000. DB_PATH pointe par défaut vers power.sqlite dans le dossier de lancement. Sauvegarder régulièrement via la commande .backup de SQLite. Ne pas publier les fichiers de la base. Le prototype localStorage n'est pas importé automatiquement.

Les sessions durent 8 heures. Le serveur limite les échecs de connexion par adresse réseau (commune derrière un proxy). Avant mise en production, prévoir la gestion des départs et changements de mots de passe, une revue de sécurité et des tests de restauration. Privilégier des données fictives pour les essais.

## Tests

- `npm test` lance un serveur de test, deux sessions et une base temporaire.
- Test mobile facultatif avec Python, `pip install playwright`, `playwright install chromium` puis `python test.py`.
