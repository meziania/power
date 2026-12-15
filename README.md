# Power Coffee

Prototype de caisse en français. Ouvrir index.html dans un navigateur ou lancer
`python3 -m http.server 8000 --bind 127.0.0.1` puis visiter http://127.0.0.1:8000.

Créer un client et choisir le seuil Café. Ajouter une carte Jus ou saisir une autre boisson.
Chaque carte a son propre seuil de 1 à 20 achats. Valider le cadeau pour réinitialiser
uniquement cette carte. La dernière opération du client peut être annulée.

Utiliser des données fictives. Le stockage local dépend du navigateur et de l’adresse utilisée.
Une seule caisse et un seul onglet à la fois. Aucune authentification, sauvegarde serveur ou synchronisation.

## Tests

Depuis la racine, lancer `node test.cjs` pour tester les actions avec un DOM simulé.
Pour tester dans Chromium, installer Playwright Python et Chromium
(`pip install playwright` puis `playwright install chromium`) et lancer `python test.py`.
