# Particulier / Commerce

*Mis à jour : 22 décembre 2026*

Le site s'adresse à deux publics : **particuliers** (mariage, séance photo, événement) et **commerces** (photos, site web). **On ne les mélange jamais** : chacun ne voit que ce qui le concerne.

- Tout est dans `js/site/commun.js` : `F.univers()`, `F.choisirUnivers(u)`, `F.surUnivers(f)` (prévient la page, qui se redessine sur place), `F.ongletsUnivers(el)` (la pastille qui glisse). Le choix est retenu (`localStorage` `site-photo-univers`).
- Adresse : `?pour=particuliers|commerces` (les anciens `#commerces` marchent encore).
- La pastille se trouve sur l'accueil (ouverture), Mon travail et Tarifs. Qui suis-je et Contact suivent le choix déjà fait.
- Contenu : dans les JSON, deux clés `particuliers` et `commerces`. Dans `tarifs.json`, chaque projet a son `univers`.
- Google : une page qui change selon le public a `"univers": true` dans son JSON (→ deux adresses dans `sitemap.xml`) et `data-univers="1"` sur son `<link rel="canonical">` (→ l'adresse canonique suit le choix).

---
[← Table des matières](../SKILL.md)
