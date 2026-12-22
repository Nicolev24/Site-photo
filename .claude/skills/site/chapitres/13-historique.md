# Décisions et essais passés

*Mis à jour : 22 décembre 2026* — pour ne pas reproposer ce qui a déjà été refusé.

| Quand | Essai | Résultat |
|---|---|---|
| déc. 2026 | Page Tarifs v1 (labo) : choix du projet en boutons, conseil, composeur de pack, étapes | refusé : « trop de boutons, on ne sait pas où cliquer » |
| déc. 2026 | Page Tarifs v2 : 3 cartes par univers, mariage « sur devis » | refusé : « on est revenu à la page de départ », « sur devis » fait penser à des prix à la tête du client |
| déc. 2026 | Page Tarifs v3 : choix du projet (grandes photos) → une page de formules par projet, prix fixes de l'app de gestion | **validé** et publié (7 déc.) ; phrases « aucun frais caché… » retirées à sa demande |
| nov. 2026 | Accueils successifs : diptyque, Polaroïds sur photo « cinéma », etc. (branches `accueil-*`, `refonte-*`) | remplacés |
| nov. 2026 | Accueil « de la lentille à la photo » : Leica 3D en direct (Three.js, `labo/appareil/`) puis modèles scannés Nikon/Olympus | refusé : « trop faux, ça se voit que c'est de la 3D » |
| nov. 2026 | Même idée en **film calculé** (Blender Cycles, 216 images, `labo/accueil/sequence/`) joué au défilement | beau sur PC mais flou/saccadé, lourd (~17 Mo), long à recalculer → abandonné pour les Polaroïds |
| 17 nov. 2026 | Téléphone : chapitres d'images fixes | refusé (pas d'effet waouh) |
| 17 nov. 2026 | Téléphone : vidéo qui se lance seule | refusé d'office |
| 17 nov. 2026 | Téléphone : « plonger dans l'objectif » (zoom + `clip-path` au défilement) | refusé : **accroche** au défilement |
| 17 nov. 2026 | Polaroïds : 7 photos avec légendes et pastille | « trop chargé » → **3 photos, sans légende** |
| 17 nov. 2026 | Polaroïds bougés en JS au défilement | accrochait → **animation par le navigateur** (scroll-driven) |
| 17 nov. 2026 | Ouverture qui finit sur un vide / grande photo de Nicolas en plein écran | → fondu sur « Derrière l'objectif », photo **entière et centrée** |
| 17 nov. 2026 | Mode nuit `#111113` puis `#232326` | → **`#1c1c1f`** |
| 17 nov. 2026 | Galerie : passer d'un coup aux couleurs chaudes | → liste aux couleurs du site, galeries « même maison, lumière chaude » |
| 17 nov. 2026 | « À propos » | → **« Qui suis-je »** + nouvelle page **« Mon travail »** |

**L'ancien accueil** (avant le 17 novembre 2026) se retrouve dans l'historique Git : `git show 9c97649:index.html` (dernier commit avant le nouveau site `44c0a0a`).

---
[← Table des matières](../SKILL.md)

## Tarifs refaits (21 décembre 2026, validés et en ligne ; maquette `labo/tarifs/` supprimée)
`labo/tarifs/` : copies de `services.html` et des 5 pages `tarifs-*.html` (`<base href="../../">`, `noindex`), qui lisent `labo/tarifs/tarifs.json` au lieu de `content/tarifs.json` (petit script en tête qui détourne `fetch`) et remplacent les deux constructeurs `tarifs_projets` / `tarifs_projet` par ceux de `labo/tarifs/tarifs-labo.js` (style : `labo/tarifs/tarifs-labo.css`). Nouveautés : grande photo d'ouverture avec deux boutons, cartes « Sur devis » (bord en pointillés), bande « Quelques images » (4 photos décalées), « Ce qui fait varier le prix » (site), « Comment ça se passe » en 4 étapes, appel final sur photo (contact + WhatsApp), mention TVA. Nouveaux champs de `tarifs.json` : `promesse`, `etapes`, `galerie`, `facteurs`, `devis_seulement`, `hero`, `appel`, formule `devis`, `mention_tva`. **À la validation** : recopier le constructeur et le style dans `js/sections-renderer.js` et `css/theme-site.css`, les données dans `content/tarifs.json`, adapter `remplirFormules` (formulaire de contact), `outils/version-texte.mjs` (pas d'offre Google sans prix) et l'app de gestion, puis supprimer `labo/tarifs/`.
- **Version 2 (même jour, remarque de Nicolas : « trois cartes toutes sur devis, on dirait qu'il y a plusieurs formules à choisir »)** : plus de cartes pour le site ; chaque page de tarifs suit le même récit : photo d'ouverture → « Ce que vous recevez » (6 points, champ `recevez`) → formules à prix (seulement s'il y a un vrai choix) → bandeau « Besoin de plus ? » pour le sur-mesure (photos de commerce) → quelques images → exemples de sites (`exemples`) → ce qui fait varier le prix → étapes → **« Trois questions »** (site : le formulaire ouvre `contact.html?formule=Site web (devis)&message=…` ; `?variante=b` = sans questionnaire, pour comparer) → questions → appel final. La tuile du site affiche « Maquette offerte » au lieu d'un prix. À la validation : le formulaire de contact doit aussi lire `?message=`.
- **Abandonné (21 déc. 2026)** : refonte typographique Instrument Serif + Geist, titres en minuscules, boutons rectangulaires (`labo/refonte/`, chapitre 5). Nicolas n'aime pas ; sujet mis de côté, ne pas reproposer cette direction telle quelle.
- **Abandonné** : 3 cartes « Sur devis » pour le site (version 1), jugées trompeuses par Nicolas. **Gardé** : version 2 avec le questionnaire.
- **Écarté le 22 déc. 2026 (maquette `labo/futur/`)** : accueil qui montrait tout (formules avec prix, lumière de la date, bande du jour J, galerie), page « Mon travail » en planche de photos qu'on zoome et filtre, légendes sous les photos, recherche. Remplacé par un accueil court et des pages de projet complètes (chapitre 5).
- **Validé et mis en ligne le 22 déc. 2026** : « La lumière d'abord » (maquette `labo/futur/`, chapitres 3 à 5). Essais écartés en chemin : police Archivo et boutons à angles droits (« je n'aime pas le côté carré ») ; scène « Le déclic » sur fond noir (la feuille seule sur la page claire est plus douce).
- **Admin et admin des galeries refaits en tableau de bord le 22 déc. 2026** (vidéo « Starloom » de Nicolas) : l'ancien éditeur par sections, glisser-déposer, est remplacé par des champs simples avec le vrai site en aperçu ; le recadrage est remplacé par un point à viser.
- **L'ancien site** (Polaroïds, Cormorant Garamond, en ligne du 17 novembre au 22 décembre 2026) est entier au commit `45ad189`.
