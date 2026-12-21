# Le style : couleurs, polices, en-tête, menu

*Mis à jour : 17 novembre 2026*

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
