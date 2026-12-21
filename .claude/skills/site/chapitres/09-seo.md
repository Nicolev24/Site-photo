# Référencement Google

*Mis à jour : 22 décembre 2026*

À garder **à chaque modification** :
- `index.html` : balise de validation **Google Search Console** (`google-site-verification`, ne jamais supprimer), titre « Photographe à Ath – Mariage, portrait & commerce | Nicolas Leveugle », description, `og:*`, `canonical` `https://nicolasleveugle.be/`, **fiche entreprise JSON-LD** (`ProfessionalService` : Ath 7800, Wallonie, Bruxelles, formules et prix).
- Chaque page : un seul `<h1>`, `<title>` + description propres, `canonical` vers sa propre adresse, `og:image`.
- **Version texte** (`<noscript>` entre `<!-- version-texte:debut -->` et `<!-- version-texte:fin -->`, dans toutes les pages, accueil compris) et **fiche entreprise** : réécrites par `outils/version-texte.mjs` (robot après chaque envoi). Les formules et prix de la fiche viennent de `content/tarifs.json` (une offre par formule à prix fixe).
- `<!-- avance:debut -->…<!-- avance:fin -->` dans le `<head>` : écrit par le même script, il fait partir tout de suite les contenus et la première photo (mesuré : 5 s → 2,6 s sur une 4G lente). Ne pas le remplir à la main.
- `sitemap.xml` : généré par `outils/optimiser-images.mjs` depuis `content/site.json` (+ `?pour=commerces` pour les pages `"univers": true`).
- `robots.txt` : interdit `/admin/` et `/galerie-admin/`. `labo/`, galerie, admin, 404 : `noindex`.
- Anciennes adresses : redirection + `noindex` + `canonical` vers la nouvelle (`a-propos.html`, `portfolio.html`). Ne jamais supprimer une ancienne adresse connue de Google sans redirection.
- Mots-clés visés : photographe Ath, mariage, couple, portrait, commerce, Wallonie, Bruxelles.

---
[← Table des matières](../SKILL.md)
