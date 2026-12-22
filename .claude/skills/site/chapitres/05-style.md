# Le style : couleurs, police, formes, mouvements

*Mis à jour : 22 décembre 2026 — nouveau design « La lumière d'abord » en ligne (validé par Nicolas)*

**L'idée** : le site se comporte comme un appareil photo. La lumière arrive d'abord (tout passe du flou au net), le nom « zoome », l'accueil raconte comment une photo se fait.

## Palette (« studio » : jamais de blanc pur ni de noir pur) — variables en tête de `css/site.css`
| | Jour | Nuit |
|---|---|---|
| Fond `--fond` | `#ededf0` | `#1c1c1f` |
| Fond alternatif `--fond-2` | `#e4e4e8` | `#222225` |
| Cartes `--carte` | `#f7f7f9` | `#252528` |
| Encre `--encre` | `#121214` | `#e9e9ec` |
| Texte atténué `--doux` | `rgba(18,18,20,.64)` | `rgba(233,233,236,.66)` |
| Traits `--trait` | `rgba(18,18,20,.17)` | `rgba(233,233,236,.17)` |

- Deux couleurs qui ont un sens, et rien d'autre : **vert** (`--net`, `--net-vif`) = le point est fait, choisi, envoyé ; **rouge** (`--coeur`) = coup de cœur. Une erreur : `--alerte`. **Pas de doré.**
- **Police** : Google Sans Flex réglée sur ses bouts ronds (`fonts/ronde.woff2`, licence `fonts/OFL-ronde.txt`), une seule famille, largeur variable (60 à 151). Le grand nom est dessiné lettre par lettre (`fonts/signe.json`, `js/site/signe.js`).
- **Formes douces** (Nicolas n'aime pas le « carré ») : tout ce qui se touche est une pastille (bouton = pastille + goutte) ; photos et panneaux ont les coins adoucis (`--r-photo`, `--r-bloc`) ; ouverture et pied = grandes cartes posées dans la page (`--r-carte`, `--bord`) ; en-tête = pastille flottante dès qu'on défile ; téléphone : menu + « Réserver » dans une barre ronde en bas (le « socle »).
- **Jour / nuit** : par défaut le site suit le **vrai soleil d'Ath** (`js/site/lumiere.js`, calcul sans service extérieur) ; l'interrupteur force un mode (clé `localStorage` **`theme`** = `jour`|`nuit`, la même que dans les galeries clients). Attribut : `html[data-lumiere]`. Une section `data-ton="sombre"` reste sombre jour et nuit.
- **Mouvements** : `--sortie` (arriver), `--aller` (traverser l'écran), `--ressort` (toucher). Ce qui suit le défilement va à la vitesse du doigt.

## Moteurs
- `js/site/objectif.js` : vraie mise au point en direct sur une photo (carte de profondeur + ronds de lumière), aussi l'aspect « photo brute » et le tirage arrondi. `js/site/ouverture.js` : l'ouverture (le nom passe derrière les mariés, le point suit la souris ou le doigt).
- `js/site/volante.js` : un sujet détaché de sa photo qui flotte en 3D (feuille d'érable ; buste du barbier pour les commerces). `js/site/scenes.js` → `photoSeFait` : la scène « Le déclic. » au défilement (lumière, détail, instant, couleurs).
- `js/site/essai.js` : maintenir / relâcher pour déclencher (page Qui suis-je).
- Préparer une photo : `outils/preparer-photo.py` (fabrique photo, profondeur, découpe, points de lumière ; modèles libres à télécharger, jamais publiés).
- Replis prévus : sans carte graphique (photos fixes), « réduire les animations » (tout est posé), navigateur ancien.

**Où sont les transitions de la vidéo** (8 sur 10 ; la recherche et le chargement de la galerie sont partis avec ces deux éléments) : interrupteur → jour/nuit ; maintenir → déclencheur (Qui suis-je) ; bouton aimanté → boutons Réserver ; onglet glissant → Particulier/Commerce, formules ; bouton qui devient une barre → envoi du contact ; menu qui sort de son bouton → téléphone ; étiquette qui penche avec la vitesse → photos et bande « Pendant » ; cœur liquide → galerie de démonstration.

**Photos prises dans les galeries clients** (accord des personnes et de l'entreprise à vérifier par Nicolas) : `scenes/feuille*`, `images/portfolio/portraits/feuille-visage.jpg`, `images/portfolio/portraits/saut-arbre-dore.jpg` (une séance d'automne) ; `images/commerces/casques-chantier.jpg`, `images/commerces/casque-blanc.jpg` (une journée sécurité en entreprise ; un nom a été effacé d'une étiquette).

**Pour tester** : `?lumiere=jour|nuit`, `?pour=particuliers|commerces`.

## Fichiers
- `css/site.css` : palette, police, boutons, en-tête, socle, accueil, scènes, pied. `css/site-pages.css` : pages intérieures. **Ce sont les seuls styles du site public.**
- Anciens styles : `css/style.css`, `css/theme-site*.css`, `css/entete.css` ne servent plus qu'à l'**espace client** (galeries, chapitre 8). `css/accueil.css` ne sert plus.
- Admin : chapitre 6.

## Refonte typographique (maquette, 21 décembre 2026) — refusée par Nicolas (« je n'aime pas, oublie pour l'instant »)
Demande de Nicolas : site plus « waouh », moderne, qui plaise aux jeunes ; il garde les couleurs, doute de la police et de l'emplacement des textes.
- Maquette : `labo/refonte/` (copies de index, moi, travail, services, tarifs-mariage, tarifs-photos-commerce, contact, générées avec `<base href="/">` + noindex) ; couche `labo/refonte/refonte.css` + `refonte.js`.
- Polices proposées : **Instrument Serif** (titres, en minuscules naturelles, grands, serrés, mot en italique) + **Geist** (texte et libellés), fichiers dans `labo/refonte/polices/` (licence OFL). Astuce de maquette : elles prennent les noms « Cormorant Garamond » et « Jost », donc tout le site bascule sans toucher aux autres fichiers.
- Aussi : boutons rectangulaires fins (comme les galeries), plus de petits traits courbes, bandeau « Faisons connaissance » sans encadré gris, titres qui montent doucement à l'apparition.
- Si validé : remplacer les polices dans `fonts/` + `css/style.css`/`css/accueil.css`, retirer `text-transform: uppercase` des titres dans `css/theme-site.css`, `css/style.css`, `css/accueil.css` (et non par JS), puis faire de même dans l'admin et la galerie.

## Règles de webdesign demandées par Nicolas
Un seul point d'attention par écran, de l'espace, hiérarchie claire ; pas de pages « chargées » ; mobile d'abord ; mouvements fluides à la vitesse du défilement ; cohérence totale entre pages (même barre, même menu, mêmes boutons) ; aucun espace vide inutile.

---
[← Table des matières](../SKILL.md)

## Pas de gros chiffres : ce qu'on fait ensemble (demandes de Nicolas, 22 décembre 2026)
« Évite de mettre des chiffres en trop gros, que ce soit le timing ou le prix » ; « ce qu'il faut surtout montrer, c'est le travail ». Page d'un projet, bloc « Ce qu'on fait ensemble » :
- **PC (≥ 900 px)** : `.fil` en trois colonnes, Avant / Ensemble (durée en petit) / Après. La phrase du milieu (`ensemble` de chaque formule) dit ce qu'on vit et pourquoi ce temps-là ; dessous, ce qui est compris ; pour le mariage, la barre des moments (la barre des heures est cachée) ; le prix en petit, en face du bouton. Textes : `projets[].fil.avant`, `.fil.apres`, `formules[].ensemble` (`content/tarifs.json`, modifiables dans l'admin).
- **Téléphone et tablette** : liste, petit prix, barre (validé : « nickel »).
- **Page Tarifs** : les « dès … € » gardent leur taille d'origine sur PC.
Abandonnés : le prix géant, puis la durée géante (« 5 h 30 »).
