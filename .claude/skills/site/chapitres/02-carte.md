# Carte du dépôt

*Mis à jour : 22 décembre 2026*

| Chemin | Contenu |
|---|---|
| `index.html` | accueil, en-tête Google + fiche entreprise JSON-LD |
| `travail.html`, `services.html` (= Tarifs), `tarifs-*.html` (5 projets), `moi.html`, `contact.html`, `mentions-legales.html`, `confidentialite.html` | les pages (chapitre 3) |
| `404.html` | « Page floue. » (chemins absolus `/css/…` car servie à n'importe quelle adresse) |
| `a-propos.html`, `portfolio.html` | anciennes adresses → renvoient vers `moi.html` / `travail.html` |
| `css/site.css` | **le style du site** : couleurs, police, boutons, en-tête, accueil, scènes |
| `css/site-pages.css` | les pages intérieures |
| `js/site/commun.js` | ce que toutes les pages partagent (objet `F`) : lecture des contenus, photos, Particulier/Commerce, jour/nuit, en-tête, menu, pied, gestes, statistiques, aperçu de l'admin |
| `js/site/<page>.js` | `accueil`, `travail`, `tarifs`, `formule` (un projet), `moi`, `contact`, `texte` (pages légales) |
| `js/site/` moteurs | `lumiere` (soleil d'Ath), `objectif` (mise au point en direct), `volante` (sujet en 3D), `ouverture`, `scenes` (déclic, avant/pendant/après), `essai` (déclencheur), `signe` (grand nom) |
| `scenes/` | photos préparées pour les scènes animées (photo, profondeur, découpe) ; faites par `outils/preparer-photo.py`, **pas modifiables dans l'admin** |
| `fonts/` | `ronde.woff2`, `signe.json` (site) ; Cormorant, Jost, Caveat (galeries clients) |
| `content/` | contenu modifiable : `accueil.json`, `tarifs.json`, `contact.json`, `site.json`, `pages/*.json` ; `images.json` (généré) ; `navigation.json` et `appearance.json` ne servent plus qu'aux galeries |
| `admin/` | admin du site (chapitre 6) ; `auth.json` = jeton GitHub chiffré |
| `galerie/` | espace client (`app.js`, `style.css`, `theme.css`, `pixieset.css`) ; s'appuie encore sur `css/style.css`, `css/entete.css`, `js/theme.js`, `js/main.js` : **ne pas y toucher sans tester les galeries** |
| `galerie-admin/` | admin des galeries (parle au Worker) |
| `worker/` | serveur Cloudflare `galerie-api` (`src/index.js`, `wrangler.toml`) |
| `outils/` | `optimiser-images.mjs`, `version-texte.mjs` (robot), `preparer-photo.py` (scènes) |
| `images/` | photos originales ; `images/tailles/` = versions WebP générées |
| `labo/` | maquettes et essais — `noindex` |
| `sitemap.xml`, `robots.txt`, `site.webmanifest`, `icones/`, `favicon.ico` | Google et icônes |
| `.claude/skills/site/` | ce livre |

---
[← Table des matières](../SKILL.md)
