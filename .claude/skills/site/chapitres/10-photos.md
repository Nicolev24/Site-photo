# Les photos

*Mis à jour : 22 décembre 2026*

- **Originaux** : `images/<dossier>/<nom>.jpg` (`mariages/`, `commerces/`, `portfolio/…`, `uploads/` pour l'admin). Jamais modifiés.
- **Versions allégées** : `images/tailles/<dossier>/<nom>-<largeur>.webp`, largeurs **480, 800, 1200, 1600, 2400** (seulement celles plus petites que l'original). Faites par `outils/optimiser-images.mjs` (robot après chaque envoi) ; liste dans `content/images.json` (`tailles`, largeur, hauteur).
- Dans un JSON : `{ "image": "images/mariages/x.jpg", "alt": "…", "position": "50% 40%" }` (chemin de l'original). `F.image()` (`js/site/commun.js`) choisit la bonne taille ; `position` = ce qui reste visible quand la photo est recadrée.
- L'`alt` (description) n'est **jamais affiché** : il sert à Google et aux personnes malvoyantes. Nicolas ne veut pas de texte sous les photos.
- Sur téléphone on ne charge jamais plus de 2 points par pixel (`dense` dans `commun.js`) : l'œil ne voit pas la différence et la page arrive plus vite.
- **`scenes/`** : photos des scènes animées, hors de `images/` pour que le robot n'y touche pas.
- Lancer à la main : `cd outils && npm ci && node optimiser-images.mjs`.
- Images 3D de l'ancien essai (Leica) : `labo/accueil/sequence/1000/` (non utilisées sur le site).

---
[← Table des matières](../SKILL.md)
