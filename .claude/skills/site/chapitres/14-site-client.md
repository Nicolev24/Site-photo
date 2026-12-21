# Refaire un site pour un client

*Mis à jour : 22 décembre 2026*

Ce site sert de **modèle** : statique, rapide, bien référencé, modifiable par le client sans développeur, hébergement gratuit.

## Ce qu'on demande au client
Nom commercial, ville et zone servie, métier/services et prix, 10 à 20 belles photos (ou séance photo de Nicolas), logo (sinon son nom, dans la police du site), 2-3 couleurs de marque, coordonnées (e-mail, téléphone/WhatsApp, Instagram, adresse, horaires), nom de domaine, avis Google.

## Étapes
1. **Nouveau dépôt** (copie de ce dépôt, sans `labo/`, `galerie/`, `galerie-admin/`, `worker/` si pas d'espace client) ; GitHub Pages sur `main` ; `CNAME` = domaine du client (chez son registrar : enregistrements A vers GitHub Pages + CNAME `www`).
2. **Contenu** : tout est dans `content/` (`accueil.json`, `tarifs.json`, `contact.json`, `site.json` — retirer `statistiques_cloudflare` ou mettre le sien —, `pages/*.json`). Un seul public : garder `particuliers` et retirer les pastilles `F.ongletsUnivers`.
3. **Couleurs** : variables en tête de `css/site.css` (garder le principe : jamais blanc ni noir purs, une couleur d'accent maximum) ; adapter `theme-color` des pages.
4. **Accueil** : textes et photos dans `content/accueil.json` ; les deux scènes animées demandent des photos préparées (`outils/preparer-photo.py`, chapitre 4). Le principe (la photo se fait au défilement, puis une phrase où l'on touche son besoin) marche pour tout métier « à photos ».
5. **Référencement** : `index.html` (titre, description, `canonical`, JSON-LD : type `LocalBusiness`/`Restaurant`…, adresse, zone, prix), `sitemap.xml`, `robots.txt` ; supprimer la balise Search Console de Nicolas et ajouter celle du client ; fiche Google Business du client.
6. **Admin** : se connecter une première fois à `/admin/` avec un jeton GitHub du dépôt du client et choisir le mot de passe (écrit `admin/auth.json`). Lui montrer où cliquer.
7. **Formulaire** : e-mail du client dans `content/contact.json` (formsubmit.co demande une confirmation par e-mail au premier envoi).
8. **Espace client** (seulement s'il en faut un) : nouveau Worker + bucket R2 + KV au nom du client, secrets, adresse `API_BASE` dans `galerie/app.js` et `galerie-admin/app.js`.
9. **Tester et publier** (chapitre 11), puis donner au client : adresse du site, de l'admin, comment modifier un texte et une photo.

## Pièges connus
- Le menu est dans `js/site/commun.js` (`LIENS`).
- Toujours vérifier que les tailles d'images existent avant de les citer.
- Augmenter les `?v=` après chaque modification CSS/JS.

---
[← Table des matières](../SKILL.md)
