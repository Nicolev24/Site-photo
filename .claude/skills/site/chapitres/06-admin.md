# L'admin et le contenu

*Mis à jour : 22 décembre 2026 — admin refait en **tableau de bord** (demande et vidéo de Nicolas)*

## Connexion
- Adresse : `https://nicolasleveugle.be/admin/` (`noindex`, interdit dans `robots.txt`).
- Nicolas tape **son mot de passe** : il déchiffre `admin/auth.json` (jeton GitHub chiffré AES-GCM + PBKDF2, 600 000 itérations) dans le navigateur. Le jeton sert ensuite à écrire dans le dépôt via l'API GitHub. Dépôt public → la sécurité dépend de la force du mot de passe. « Mot de passe oublié » : jeton GitHub + nouveau mot de passe.
- **Ne jamais** demander un mot de passe ou un jeton dans la conversation.
- Les visites et les galeries viennent du serveur des galeries : même mot de passe que `/galerie-admin/`, demandé une fois par appareil (carte « Relie tes galeries »).

## Ce qu'il y trouve (menu de gauche ; tiroir en bas sur téléphone)
| Écran | Adresse | Ce qu'on y fait |
|---|---|---|
| Tableau de bord | `#tableau` | visites, pages vues, galeries, coups de cœur, courbe avec la période d'avant, aujourd'hui + soleil d'Ath, galeries récentes, **À voir** (à cocher), dernières publications |
| Visites | `#visites` | le détail, jour par jour |
| Accueil, Mon travail, Tarifs (+ `#tarifs/mariage`…), Qui suis-je, Contact, Textes légaux | `#accueil`… | **modifier une page** : les champs à gauche, le vrai site à droite, en direct |
| Galeries clients | `/galerie-admin/` | chapitre 8 |
| Photos du site | `#photos` | toutes les photos, où elles sont affichées, en ajouter |
| Réglages | `#reglages` | mot de passe, galeries, jeton de statistiques |

**Que des vraies données**, jamais de chiffre inventé. Pas de barre de recherche (Nicolas n'en veut pas).

## Comment c'est fait (`admin/js/`, objet `A`)
- `depot.js` : GitHub (connexion, lecture, **publication en un seul commit** ; si GitHub refuse cette méthode, un commit par fichier). `galeries.js` : statistiques et galeries. `graphes.js` : courbes, barres, anneau, soleil. `photos.js` : photothèque (site, galeries clients, cet appareil ; réduction à 2600 px). `champs.js` : les champs. `editeur.js` : **la description de chaque page** (`PAGES`, `projet`, `texteLegal`), l'aperçu, publier, réglages. `tableau.js` : tableau de bord et visites. `app.js` : connexion et changement de vue. `cadre.js` : menu, icônes, messages, **communs à l'admin des galeries**.
- Style : `admin/tableau.css`, par-dessus `css/site.css` (mêmes police, couleurs, boutons, interrupteur jour/nuit). La signature vient de la vidéo de Nicolas : **une grande feuille qui se divise en cartes** (`.a-vue.bloc`), puis les chiffres montent et les courbes se dessinent. Le fond suit la lumière d'Ath.
- Couleurs des graphiques (`--s1` bleu, `--s2` orange, `--s3` vert d'eau) : vérifiées pour les daltoniens et le contraste, jour et nuit. Une seule teinte pour une quantité ; trois au plus côte à côte.

## Ajouter un champ modifiable
1. Mettre la valeur dans le JSON (`content/…`) et la lire dans le script de la page (`js/site/…`).
2. L'ajouter dans `PAGES` (`admin/js/editeur.js`) : `T` texte court, `L` texte long, `P` photo, `LI` liste, `choix`, `bascule`. Dans un chemin, `$u` = particuliers ou commerces.
C'est tout : le champ, l'aperçu et la publication suivent.

## À savoir
- **L'aperçu est la vraie page** dans un cadre. L'admin pose les brouillons dans `window.__brouillons` ; `F.lire` (`js/site/commun.js`) les lit à la place des fichiers, et `F.rafraichir()` redessine. Toucher un texte ou une photo dans l'aperçu ouvre son champ.
- Une photo se **pointe** (viseur) au lieu de se recadrer : `position` = ce qui reste visible.
- Avant d'écrire, l'admin vérifie que le fichier n'a pas changé ailleurs (Claude, robot) et prévient. Après, il attend que le vrai site serve la nouvelle version et le dit.
- Titre et description Google : écrits dans `content/pages/<page>.json` **et** dans le `<head>` de la page.
- Pas modifiables ici : les photos des scènes animées (`scenes/`), le menu, le nom des 5 projets.
- `RAPPELS` (`tableau.js`) : petits rappels que Claude laisse à Nicolas dans « À voir » ; il les coche.
- Augmenter les `?v=` de `admin/index.html` **et** de `galerie-admin/index.html` à chaque changement (`tableau.css` et `cadre.js` servent aux deux).
- Tester sans mot de passe : Playwright, jeton factice (`localStorage` `site-photo-admin-token`) et `route` pour `api.github.com` et le serveur des galeries. Vérifier qu'une publication ne change **que** la valeur modifiée.
- Ancien admin (`admin/app.js`, `editor.js`, `preview.*`, `admin.css`, `theme-pro.css`, `theme-toggle.js`) : plus utilisé, à supprimer quand Nicolas est d'accord.

---
[← Table des matières](../SKILL.md)
