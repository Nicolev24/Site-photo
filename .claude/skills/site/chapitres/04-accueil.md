# La page d'accueil

*Mis à jour : 24 décembre 2026 — « La lumière d'abord », validée par Nicolas et mise en ligne*

Fichiers : `index.html`, `js/site/accueil.js`, `js/site/ouverture.js`, `js/site/scenes.js` (`F.declic`, `F.fin`), `css/site.css`. Textes et photos : **`content/accueil.json`**.

## Ce que voit le visiteur, en 5 blocs
1. **Ouverture** : une photo **nette, tout de suite** ; le nom passe **derrière** les gens (dessiné une seule fois, découpe `scenes/<n>-sujet.webp`). Aucun calcul ensuite. « La lumière d'abord. », Réserver, Particulier / Commerce. Photos : `scenes/etincelles` (particuliers), `scenes/salon` (commerces), réglages `VUES` dans `ouverture.js`.
2. **Mon travail** : 3 photos (`travail`), celle du milieu devant. On touche → « Mon travail ».
3. **Le déclic.** : la photo se fait au défilement, à la vitesse du doigt — lumière, détail (feuille d'érable en 3D ; le barbier et son client, vus de dos, pour les commerces : `scenes/tondeuse*`, choisie par Nicolas le 22 décembre), instant, couleurs. Quatre phrases (`declic`).
4. **La phrase** : « Vous préparez *un mariage*, *une séance photo* ou *un événement* ? » (`choix`). On touche un mot → la page du projet.
5. **À vous** : portrait rond de Nicolas (→ Qui suis-je), Réserver (`fin`).

**Aucun prix, aucun détail sur l'accueil** : Nicolas l'a trouvé trop chargé (22 décembre). Le détail vit sur la page de chaque projet.

## À savoir
- **Pas de flou ni de mise au point qui suit la souris sur la première photo** (Nicolas, 24 décembre 2026 : « la toute première photo doit être nette »). C'était recalculé à chaque mouvement : très lent sans bonne carte graphique. Ne pas le remettre.
- « Le déclic » reste animé, mais allégé le même jour : ne se dessine que visible, s'arrête vite au repos, baisse sa finesse tout seul si l'appareil peine.
- Les photos des scènes (ouverture, déclic) sont **préparées** (profondeur, découpe) : on ne les change pas depuis l'admin. Pour en faire une nouvelle : `outils/preparer-photo.py`, puis régler `VUES` (`ouverture.js`) ou `FAIRE` (`scenes.js`).
- Quand on change Particulier ↔ Commerce, la section qu'on regarde ne bouge pas (`caler` dans `accueil.js`).
- Replis : sans carte graphique (photos fixes), « réduire les animations » (tout est posé), navigateur ancien.
- Ancien accueil (Polaroïds, 17 novembre → 21 décembre 2026) : commit `45ad189`.

---
[← Table des matières](../SKILL.md)
