# Les pages

*Mis à jour : 22 décembre 2026*

**Règle : une info = une seule place.** Chaque page a un rôle, et rien d'autre.

| Page | Son rôle | Contenu | Script |
|---|---|---|---|
| `index.html` | Donner envie et orienter, en 5 blocs. **Aucun prix.** (chapitre 4) | `content/accueil.json` | `accueil.js` |
| `travail.html` | Une **présentation**, pas une galerie : quelques chapitres par univers, 2 photos et un texte chacun. Pour en voir plus : Instagram. | `content/pages/travail.json` | `travail.js` |
| `services.html` | **Tarifs** : choisir son projet (« dès … € »), ce qui est toujours compris, les questions. | `content/tarifs.json`, `content/pages/services.json` | `tarifs.js` |
| `tarifs-mariage.html`, `tarifs-seance-photo.html`, `tarifs-evenement.html`, `tarifs-photos-commerce.html`, `tarifs-site-web.html` | Tout le détail d'**un projet** : prix et durée, puis Avant / Pendant / Après, ce qu'on reçoit. | `content/tarifs.json` ; la page dit lequel : `<body data-projet="mariage">` | `formule.js` + `scenes.js` |
| `moi.html` | La personne, et le déclencheur à essayer. | `content/pages/moi.json` | `moi.js`, `essai.js` |
| `contact.html` | **Une question à la fois**, avec des boutons : quoi → quelle formule (durée, petit prix) → quand (et ville) → où répondre (prénom, e-mail **ou** téléphone). Le site web saute la formule et la date. Préremplie (les questions déjà répondues sont sautées) par `?formule=`, `?date=AAAA-MM-JJ`, `?liste=`, `?message=`. | `content/pages/contact.json`, `content/contact.json` | `contact.js` |
| `mentions-legales.html`, `confidentialite.html` | Textes légaux. | `content/pages/<page>.json` (`blocs` : titre, texte, liste) | `texte.js` |

- **Menu, en-tête, pied** : écrits une seule fois dans `js/site/commun.js` (`LIENS`, `F.charpente`, `F.pied`).
- **Liste des pages** (robot Google, plan du site) : `content/site.json` → `pages`.
- **Titre et description pour Google** : `seo` de `content/pages/<page>.json` **et** `<head>` de la page (l'admin écrit les deux).

## Un projet dans `content/tarifs.json`
`id`, `univers`, `page`, `nom` (pour Google et le formulaire), `titre` (affiché), `pourqui`, `promesse`, `photo` (en-tête), `photo_liste` (page Tarifs), `formules` (nom, durée, `ensemble` = ce qu'on fait, prix, inclus, `phare` = proposée en premier, `devis` = sur devis, `couvre` = du moment n° x au n° y), `fil` (avant et après en bref), `moments` (mariage : la barre de la journée ; sinon la barre compte les heures lues dans `duree`), `lumiere` (affiche « la lumière de votre date » et finit la phrase) **ou** `liste` (photos à cocher, commerce), `pendant` (titre, texte, photos en bande), `galerie` (4 photos, avec les cœurs) **ou** `formats` (une photo recadrée Google / Instagram / site / affiche), `recevez`, `options`, `note`. Le site web a `devis_seulement`, `facteurs`, `exemples`, `etapes` et pas de `pendant`. Textes communs « Avant / Après » : `recit.particuliers` et `recit.commerces`.

## Ajouter un projet ou une page
1. Copier une page du même genre (`tarifs-mariage.html`), changer `<title>`, description, `og:*`, `canonical`, `data-projet`.
2. Créer `content/pages/<slug>.json` (`seo`, `projet`) ; ajouter le projet dans `content/tarifs.json`, et la page dans `content/site.json`.
3. Si on doit pouvoir y aller depuis l'accueil : `PAGES` dans `js/site/accueil.js` et `js/site/travail.js`, et `content/accueil.json` (`choix`).
4. Lancer `node outils/version-texte.mjs` et `node outils/optimiser-images.mjs`, tester (chapitre 11).

---
[← Table des matières](../SKILL.md)
