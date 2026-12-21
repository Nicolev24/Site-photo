# Le site en bref

*Mis à jour : 22 décembre 2026 (nouveau site « La lumière d'abord » en ligne)*

- **Hébergement** : GitHub Pages, dépôt `Nicolev24/Site-photo`, branche **`main` = le site en ligne** (`CNAME` → `nicolasleveugle.be`). Un envoi sur `main` est en ligne en ~1 minute.
- **Technique** : HTML/CSS/JS statique, aucun framework, aucune étape de construction. Une seule police, hébergée ici (`fonts/ronde.woff2`, Google Sans Flex à bouts ronds).
- **Comment une page se construit** : un petit fichier HTML (en-tête complet pour Google + un cadre vide), un script par sorte de page dans `js/site/`, et les textes / photos / prix lus dans `content/*.json` — les fichiers que l'admin modifie. Rien d'important n'est écrit en dur dans le code.
- **Après chaque envoi sur `main`**, le robot `.github/workflows/images.yml` :
  1. prépare les tailles allégées des photos (`outils/optimiser-images.mjs` → `images/tailles/`, `content/images.json`) et le plan du site ;
  2. réécrit dans chaque page la version texte pour Google, la ligne `F.avance(…)` (ce qui se charge en premier) et la fiche entreprise de l'accueil (`outils/version-texte.mjs`).
  Il fait lui-même un commit « github-actions[bot] » : **toujours partir de la dernière version de `main`** avant de travailler.
- **Admin du site** : `/admin/` (mot de passe → modifie les JSON via l'API GitHub). Voir chapitre 6.
- **Espace client** : `/galerie/` + serveur Cloudflare Worker `galerie-api` (photos dans R2). Admin des galeries : `/galerie-admin/`. Voir chapitre 8.
- **Formulaire de contact** : envoyé par `formsubmit.co` vers l'e-mail de `content/contact.json` (`js/site/contact.js`). S'il échoue, un e-mail déjà rempli est proposé.
- **Statistiques** : Cloudflare Web Analytics (jeton dans `content/site.json` → `statistiques_cloudflare`, chargé par `js/site/commun.js`), lues dans l'admin via le Worker (`/api/admin/stats`).
- **Maquettes** : le dossier `labo/` contient les essais (jamais indexés, `noindex`). Rien de `labo/` n'est relié au site.
- **Revenir en arrière** : l'ancien site (Polaroïds, Cormorant Garamond) est entier au commit **`45ad189`** (`git show 45ad189:index.html`). Ses fichiers (`js/render.js`, `js/sections-renderer.js`, `js/accueil.js`, `js/univers.js`, `css/accueil.css`) sont encore là mais **le site ne s'en sert plus** : à supprimer quand Nicolas est d'accord.

---
[← Table des matières](../SKILL.md)
