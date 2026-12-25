# THINISSA EXPERIENCE

La conciergerie de la Villa Thinissa, à Cap Zebib. Le voyageur demande depuis la tablette ou son téléphone ; le téléphone de Rhouma sonne ; il répond en trois gestes ; le voyageur voit l'heure prévue.

## Mettre en ligne sur Netlify

1. Importer ce dépôt : `netlify.toml` règle la construction.
2. Dans les variables d'environnement du site, ajouter ADMIN_PASSWORD : le mot de passe de l'équipe, 10 caractères au moins.
3. Relancer un déploiement.

Les données et les photos vont dans Netlify Blobs, rien d'autre à installer. Tant que ADMIN_PASSWORD manque, le site fonctionne seul, chaque appareil gardant ses propres données.

## Relier le téléphone de Rhouma

Espace équipe (`/#equipe`), « Maison » : ouvrir le lien ou le QR code sur son téléphone, toucher « Commencer », accepter les notifications. Sur iPhone, l'ajouter d'abord à l'écran d'accueil. « Envoyer un essai » vérifie que ça sonne. « Changer le lien » coupe un téléphone perdu.

## À chaque séjour

1. « Séjour » : saisir le nom, ouvrir le séjour. Un code est créé.
2. Envoyer le lien aux voyageurs, ouvrir le lien borne sur la tablette.
3. Au départ, clôturer : nom, réponses, demandes et photos des voyageurs sont effacés.

## Réglages facultatifs

| Variable | Rôle |
|---|---|
| PUBLIC_URL | Adresse publique, si elle diffère de celle du site |
| NOTIFY_URL | Adresse https qui reçoit aussi chaque demande en texte simple |
| HA_URL et HA_TOKEN | Home Assistant, pour l'éclairage |

## Sans Netlify

Node 22.13 ou plus : `npm install`, `npm run build`, puis `node server.mjs` avec ADMIN_PASSWORD défini. DATA_DIR garde les données. Un Dockerfile est fourni.

## Où changer quoi

- public/content.js : contenus, mot d'accueil (WELCOME), images et mots de Rhouma (SIGNS), programme (PROG), rappels (NUDGES).
- public/app.js : voyageur. rhouma.js : écran de Rhouma. admin.js : équipe. store.js : données.
- api.mjs : règles, droits et notifications. netlify/functions/api.mjs et server.mjs les font tourner.
