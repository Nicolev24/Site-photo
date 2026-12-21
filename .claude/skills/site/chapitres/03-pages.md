# Les pages

*Mis à jour : 21 décembre 2026*

| Menu | Fichier | Contenu | Particularités |
|---|---|---|---|
| (logo) Accueil | `index.html` | HTML + `js/accueil.js` | pas de `render.js` ; voir chapitre 4 |
| Qui suis-je | `moi.html` | `content/pages/moi.json` | change selon Particulier/Commerce |
| Mon travail | `travail.html` | `content/pages/travail.json` | ouvre sur une grande photo : sur téléphone la barre du haut est incrustée dedans |
| Tarifs | `services.html` | `content/pages/services.json` (une section `tarifs_projets`) | choix du projet selon Particulier/Commerce : une grande photo par projet, « dès … € » |
| (depuis Tarifs) | `tarifs-mariage.html`, `tarifs-seance-photo.html`, `tarifs-evenement.html`, `tarifs-photos-commerce.html`, `tarifs-site-web.html` | `content/pages/tarifs-*.json` (une section `tarifs_projet`) | formules, options, déplacement, questions, « Voir aussi » ; la page force l'univers du projet (changer d'univers dans la barre ramène à Tarifs) |
| Contact | `contact.html` | `content/pages/contact.json` | formulaire (formsubmit.co), `?formule=` pré-remplit le choix |
| Espace client | `galerie/index.html` | API du Worker | voir chapitre 8 |
| (pied) Mentions légales, Confidentialité | `mentions-legales.html`, `confidentialite.html` | JSON | |

- **Menu et pied de page** : `content/navigation.json` (liens du menu, bouton « Réserver », liens du pied). L'accueil a son menu **écrit dans `index.html`** : le modifier aux deux endroits.
- **Liste des pages** (admin + robot Google) : `content/site.json` → `pages` (`slug` = nom du fichier sans `.html`). La page `index` y reste pour la fiche Google, mais **son contenu admin (`content/pages/index.json`) n'est plus affiché** (ancien accueil).
- **Navigation sans rechargement** : sur les pages JSON, `render.js` intercepte les liens internes et reconstruit la page (transition). L'accueil est **exclu** (`slugDe()` renvoie `null` pour `index`) : y aller recharge vraiment la page.
- **Tarifs (7 décembre 2026)** : **tous les prix sont dans `content/tarifs.json`** (projets → formules, options, déplacement, « toujours inclus », questions par univers). Le lisent : `js/sections-renderer.js` (`buildTarifsProjets`, `buildTarifsProjet`, formulaire de contact `remplirFormules` = un groupe par projet, `buildApercuFormules`), `js/accueil.js` (une carte par projet, sans prix), `outils/version-texte.mjs` (version texte + offres Google). Style : bloc « Tarifs » à la fin de `css/theme-site.css` (classes `tp-…`). Ajouter un projet = l'ajouter dans `content/tarifs.json` **et** créer sa page (`tarifs-<nom>.html` copiée d'une autre + `content/pages/tarifs-<nom>.json` + `content/site.json` + `sitemap.xml`).
- **Pages de tarifs refaites (21 décembre 2026)** : `buildTarifsProjet` raconte chaque projet de haut en bas : grande photo d'ouverture (`hero` sinon `image`, `promesse`, 2 boutons) → « Ce que vous recevez » (`recevez` : 6 points) → formules à prix (une formule `devis: true` devient le bandeau « Besoin de plus ? ») → « Quelques images » (`galerie`, 2 ou 4 photos) → exemples (`exemples`) → « Ce qui fait varier le prix » (`facteurs`) → « Comment ça se passe » (`etapes`) → questionnaire « Trois questions » si `devis_seulement` (le site web : aucune formule, aucun prix ; il ouvre `contact.html?formule=Site web (devis)&message=…`, et le formulaire de contact remplit le message avec `?message=`) → options → questions → appel final sur photo (`appel`, contact + WhatsApp de `content/contact.json`) → « Voir aussi » → `mention_tva`. La tuile d'un projet `devis_seulement` affiche « Maquette offerte ». Style : bloc « Tarifs refaits » à la fin de `css/theme-site.css` (classes `tl-…`).
- **Anciennes adresses** : `a-propos.html` → `moi.html`, `portfolio.html` → `travail.html` (redirection + `noindex` + `canonical`).

## Ajouter une page (checklist)
1. Copier `services.html` en `<slug>.html` ; changer `<title>`, description, `og:*`, `canonical` ; vider le bloc entre `<!-- version-texte:debut -->` et `<!-- version-texte:fin -->`.
2. Créer `content/pages/<slug>.json` (`seo` + `sections`) — ou depuis l'admin (« Nouvelle page »).
3. L'ajouter à `content/site.json`, au menu (`content/navigation.json` **et** `index.html`), au `sitemap.xml` (+ `?pour=commerces` si elle change selon l'univers) et, si elle change selon l'univers, à la liste de `js/sections-renderer.js` (`/^(a-propos|moi|travail|services|contact)\.html/`).
4. Tester (chapitre 11).

---
[← Table des matières](../SKILL.md)
