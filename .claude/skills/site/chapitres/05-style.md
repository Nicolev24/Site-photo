# Le style : couleurs, polices, en-tête, menu

*Mis à jour : 22 décembre 2026*

## Palette (« studio » : noir et blanc, jamais de blanc pur ni de noir pur)
| | Jour | Nuit |
|---|---|---|
| Fond | `#ededf0` | `#1c1c1f` (anthracite, validé après 2 essais) |
| Fond alternatif | `#e4e4e8` | `#222225` |
| Cartes | `#f7f7f9` | `#252528` |
| Encre (texte) | `#121214` | `#e9e9ec` |
| Texte atténué | `rgba(18,18,20,.66)` | `rgba(233,233,236,.64)` |
| Traits | `rgba(18,18,20,.16)` | `rgba(233,233,236,.15)` |

- **Pas de doré** sur le site (l'accent `appearance.json` de l'admin est volontairement ignoré : `!important` dans `theme-site.css`). Le doré ne reste qu'en **petites touches dans les galeries clients** (chapitre 8).
- Polices : **Cormorant Garamond** (titres, en CAPITALES, fines), **Jost** (texte, petites capitales espacées pour les libellés).
- Boutons : **fins, contour, en pilule** (`border-radius: 999px`). « Réserver » dans la barre : 36 px de haut, partout identique.
- Mode jour/nuit : `js/theme.js` (clé `localStorage` **`theme`** = `jour`|`nuit`, posé avant l'affichage). **Une seule icône** : lune en jour, soleil en nuit. Sur téléphone, le bouton est dans le menu (« Mode nuit / Mode jour »), comme l'accueil.

## Maquette en cours : « La lumière d'abord » (`labo/futur/`, 21 décembre 2026) — à montrer à Nicolas, rien en ligne
Demande de Nicolas : un site « futuriste plutôt que classique et comme tout le monde », inspiré de ses trois vidéos (site Velde ; « 10 transitions » ; site du croissant « Aube »), **formes douces et rondes**, pensé aussi pour téléphone **et** tablette.

**L'idée** : le site se comporte comme un appareil photo. La lumière arrive d'abord (tout passe du flou au net), le nom « zoome », et l'accueil raconte comment une photo se fait. Vert = le point est fait / choisi / envoyé ; rouge = coup de cœur. Les couleurs du site ne changent pas.
- **Police** : Google Sans Flex réglée sur ses bouts ronds (`polices/ronde.woff2`, licence `OFL-ronde.txt`), une seule famille, largeur variable (60 à 151). Le grand nom est dessiné lettre par lettre (`polices/signe.json`, `js/signe.js`).
- **Formes** : tout ce qui se touche est une pastille (bouton = pastille + goutte) ; ouverture, formules et pied = grandes cartes arrondies posées dans la page (`--r-carte`, `--bord`) ; en-tête = pastille flottante dès qu'on défile ; sur téléphone, menu + « Réserver » dans une barre ronde en bas (le « socle »).
- **Jour / nuit** : par défaut le site suit le **vrai soleil d'Ath** (`js/lumiere.js`, calcul sans service extérieur, exact à la minute) ; l'interrupteur force un mode (clé `futur-lumiere`).

**Avis de Nicolas (22 décembre 2026)** : animations et textes OK ; il a demandé moins d'infos sur l'accueil, pas de descriptions sous les photos, pas de recherche, pas de galerie. D'où la règle : **une info = une seule place**.

| Page | Son rôle, et rien d'autre |
|---|---|
| `index.html` | Donner envie et orienter, en 5 blocs : ouverture, 3 photos (`TRIO`), « Le déclic. », la phrase « Vous préparez un mariage, une séance photo ou un événement ? » (`PROJETS`, on touche un mot), portrait rond + Réserver. **Aucun prix.** |
| `travail.html` | Une **présentation**, pas une galerie : 3 chapitres par univers, 2 photos et un texte chacun (`CHAPITRES` dans `js/travail.js`). Particulier et Commerce jamais mélangés. Pour en voir plus : Instagram. |
| `tarifs.html` | Choisir : les projets avec « dès … € », ce qui est toujours compris, les questions. |
| `formule.html?projet=mariage\|seance\|evenement\|photos-commerce\|site` | Tout le détail d'un projet : prix et durée, puis **Avant** (lumière de la date, ou liste des photos), **Pendant** (4 ou 5 photos en bande), **Après** (galerie et cœurs, ou formats), ce qu'on reçoit (`RECIT` dans `js/scenes.js`). |
| `moi.html` | La personne, et le déclencheur à essayer. |
| `contact.html` | La phrase à compléter (**envoi simulé**) ; la formule et la date choisies y arrivent déjà remplies. |

Toutes `noindex`. Textes et prix lus dans `content/*.json`, comme le vrai site. Pour tester : `?lumiere=jour|nuit`, `?pour=particuliers|commerces`.

**Moteurs**
- `js/objectif.js` : vraie mise au point en direct sur une photo (carte de profondeur + ronds de lumière), aussi l'aspect « photo brute » et le tirage arrondi. `js/ouverture.js` : l'ouverture (le nom passe derrière les mariés, le point suit la souris ou le doigt).
- `js/volante.js` : un sujet détaché de sa photo qui flotte en 3D (feuille d'érable ; buste du barbier pour les commerces). `js/scenes.js` → `photoSeFait` : la scène « Le déclic. » au défilement (lumière, détail, instant, couleurs).
- `js/essai.js` : maintenir / relâcher pour déclencher (page Qui suis-je).
- Préparer une photo : `outils/preparer-photo.py` (fabrique photo, profondeur, découpe, points de lumière ; modèles libres à télécharger, jamais publiés).
- Replis prévus : sans carte graphique (photos fixes), « réduire les animations » (tout est posé), navigateur ancien.

**Où sont les transitions de la vidéo** (8 sur 10 ; la recherche et le chargement de la galerie sont partis avec ces deux éléments) : interrupteur → jour/nuit ; maintenir → déclencheur (Qui suis-je) ; bouton aimanté → boutons Réserver ; onglet glissant → Particulier/Commerce, formules ; bouton qui devient une barre → envoi du contact ; menu qui sort de son bouton → téléphone ; étiquette qui penche avec la vitesse → photos et bande « Pendant » ; cœur liquide → galerie de démonstration.

**À faire si Nicolas valide** : reprendre l'admin et `sections-renderer.js` (les constructeurs actuels ne connaissent pas ces mises en page), brancher le vrai envoi du contact, garder `<head>` / JSON-LD / version texte (chapitre 9), passer les photos de `labo/futur/photos/` dans `images/`, puis accorder « Vos shootings », les galeries et l'admin. **Avant la mise en ligne : Nicolas vérifie l'accord des personnes et des entreprises** visibles sur les photos prises dans les galeries clients (une séance d'automne : `feuille`, `saut` ; une journée sécurité en entreprise : `casques`, `casque`, où un nom a été effacé d'une étiquette).

## Refonte typographique (maquette, 21 décembre 2026) — refusée par Nicolas (« je n'aime pas, oublie pour l'instant »)
Demande de Nicolas : site plus « waouh », moderne, qui plaise aux jeunes ; il garde les couleurs, doute de la police et de l'emplacement des textes.
- Maquette : `labo/refonte/` (copies de index, moi, travail, services, tarifs-mariage, tarifs-photos-commerce, contact, générées avec `<base href="/">` + noindex) ; couche `labo/refonte/refonte.css` + `refonte.js`.
- Polices proposées : **Instrument Serif** (titres, en minuscules naturelles, grands, serrés, mot en italique) + **Geist** (texte et libellés), fichiers dans `labo/refonte/polices/` (licence OFL). Astuce de maquette : elles prennent les noms « Cormorant Garamond » et « Jost », donc tout le site bascule sans toucher aux autres fichiers.
- Aussi : boutons rectangulaires fins (comme les galeries), plus de petits traits courbes, bandeau « Faisons connaissance » sans encadré gris, titres qui montent doucement à l'apparition.
- Si validé : remplacer les polices dans `fonts/` + `css/style.css`/`css/accueil.css`, retirer `text-transform: uppercase` des titres dans `css/theme-site.css`, `css/style.css`, `css/accueil.css` (et non par JS), puis faire de même dans l'admin et la galerie.

## Fichiers
- `css/theme-site.css` : palette (`html[data-theme="jour|nuit"]`), titres, boutons, bouton lune/soleil, texte clair sur photo plein écran.
- `css/theme-site-auto.css` : **généré** — `python3 outils/theme-neutre.py` (relancer si `css/style.css` change).
- `css/entete.css` : barre (64 px ordinateur / 56 px téléphone, nom sur une ligne), menu téléphone **plein écran à la couleur du site**, « Menu »/« Fermer » en toutes lettres, barre **incrustée sur la photo** d'ouverture (`html.photo-en-tete`, calculé par `js/main.js`).
- Accueil : ses propres variables dans `css/accueil.css` (`--fond`, `--encre`…, mêmes valeurs).
- Admin : `admin/theme-pro.css` (dernier bloc « Accord avec le nouveau site »).
- Galerie : `galerie/theme.css` (chapitre 8).
- Ordre de chargement des pages JSON : `style.css` → `theme-site-auto.css` → `theme-site.css` → `entete.css` → `theme.js`.

## Règles de webdesign demandées par Nicolas
Un seul point d'attention par écran, de l'espace, hiérarchie claire ; pas de pages « chargées » ; mobile d'abord ; mouvements fluides à la vitesse du défilement ; cohérence totale entre pages (même barre, même menu, mêmes boutons) ; aucun espace vide inutile.

---
[← Table des matières](../SKILL.md)
