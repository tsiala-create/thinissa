# THINISSA EXPERIENCE

La borne d'accueil de la Villa Thinissa, à Cap Zebib : le mot de Rym et Taher, quelques questions, puis un programme jour par jour et les demandes à Rhouma.

## Démarrer

Node 22.13 ou plus. Lancer `npm install` (il ne sert qu'aux polices), définir la variable ADMIN_PASSWORD (10 caractères au moins), lancer `node server.mjs`, puis ouvrir http://localhost:3000/#equipe

## Mettre en ligne

Un hébergeur Docker ou Node, avec un **disque persistant** monté sur DATA_DIR et du https.

| Variable | Rôle |
|---|---|
| ADMIN_PASSWORD | Mot de passe de l'équipe, obligatoire |
| DATA_DIR | Dossier de la base et des photos, à sauvegarder |
| PORT | 3000 par défaut |
| PUBLIC_URL | Adresse publique du site |
| HTTPS=1 et TRUST_PROXY=1 | Lorsque l'hébergeur gère le https |
| NOTIFY_URL | Facultatif : adresse https qui reçoit chaque demande en texte simple |
| HA_URL et HA_TOKEN | Facultatif : Home Assistant, pour l'éclairage |

## Ouvrir sur Netlify

Importer le dépôt : `netlify.toml` règle tout. Cette version n'a pas de serveur : réponses, demandes et photos restent sur l'appareil, et l'espace équipe s'ouvre sans mot de passe, sur les seules données de cet appareil. Pour partager entre tablette, téléphones et TV, utiliser le serveur ci-dessus.

## À chaque séjour

1. Espace équipe, « Séjour » : saisir le nom, ouvrir le séjour. Un code est créé.
2. Envoyer le lien aux voyageurs, ouvrir le lien borne sur la tablette.
3. Au départ, clôturer : nom, réponses, demandes et photos sont effacés.

## La borne

Le lien borne finit par #borne ; l'appareil s'en souvient, #telephone annule. Mettre le navigateur en plein écran. La veille se lance après 75 secondes. Les demandes deviennent des QR codes, ou s'ouvrent dans le WhatsApp de la tablette (« Maison »).

## Les photos

Uniquement celles de la maison : espace équipe, « Photos ». Sans photo, une carte porte un dessin aux couleurs de Thinissa.

## Où changer quoi

- public/content.js : contenus de départ, mot d'accueil (WELCOME), règles du programme (PROG), rappels (NUDGES).
- public/app.js : parcours voyageur. admin.js : équipe. play.js : jeux. studio.js : cadres photo.
- server.mjs : base SQLite, droits, synchronisation, photos.
