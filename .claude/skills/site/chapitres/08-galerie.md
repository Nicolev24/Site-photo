# Espace client et galeries

*Mis à jour : 22 décembre 2026*

## Pour le client
- Nicolas envoie un **lien** `galerie/index.html?g=<jeton>` + un **mot de passe** (ex. « Pivoine-Sable-48 »).
- Sur la couverture : « Je suis le client » (mot de passe → favoris ♥, galerie retrouvée ensuite dans « Vos shootings ») ou « Je suis invité » (voir et télécharger, sans cœurs).
- Grille en maçonnerie, visionneuse, favoris (enregistrés sur le serveur), sélection, téléchargement d'une photo / de la sélection / de tout (dossier ou une par une), mot d'accueil de Nicolas, lien « avis Google ».
- **« Espace client »** du menu (sans `?g=`) : liste « Vos shootings » de ce navigateur.

## Parties d'une galerie (8 décembre 2026, comme les « sets » de Pixieset)
- Une galerie peut être découpée en parties (« Employés » / « Formateurs », « Préparatifs » / « Cérémonie » / « Soirée »…). Sans partie : une seule grille, comme avant.
- **Serveur** : `galleries/<id>/parties.json` = `{ parties: [{id, nom}], photos: { "<fichier>": "<id>" } }` (écriture sûre avec etag, comme l'index). Route admin `PUT /api/admin/galleries/<id>/parties` (`parties` remplace la liste ; `photos` ne change que les photos citées, `""` = sans partie). L'envoi d'une photo accepte un champ `partie`. Les réponses admin et client ajoutent `parties` et `photo.partie` ; le client ne reçoit que les parties qui ont des photos.
- **Client** (`galerie/app.js`, `preparerParties`, `majParties`) : onglets au-dessus des photos (`#parties-barre`), une partie à la fois + « Toutes » (+ « Autres photos » s'il y en a sans partie) ; « Télécharger (n) » = la partie affichée ; « Mes favoris » cache les onglets. Style à la fin de `galerie/theme.css`.
- **Admin** (`galerie-admin/`) : carte « Parties de la galerie » (ajouter, renommer, ordre, retirer, « Enregistrer les parties »), choix « Envoyer les photos dans la partie » au-dessus de la zone d'envoi, onglets de filtre sur les photos, rond ✓ sur chaque photo → barre « Mettre dans … / Déplacer ».
- Ancien serveur (pas encore mis à jour) : pas de `parties` dans les réponses → rien ne change pour le client ; l'admin dit de mettre le serveur à jour.
- Tester sans Cloudflare : le Worker s'importe dans Node avec un faux R2 (Map + etag) et Playwright intercepte `galerie-api…` (fait le 8 déc. 2026).

## Le serveur (Cloudflare Worker `galerie-api`)
- Code : `worker/src/index.js` ; config `worker/wrangler.toml` ; adresse `https://galerie-api.nicoleveugle.workers.dev`.
- Photos dans **R2** (`PHOTOS_BUCKET` = `galerie-photos`), limites de tentatives dans **KV** (`RATE_LIMIT_KV`).
- Secrets (dans Cloudflare, jamais dans le dépôt) : `ADMIN_PASSWORD`, `SESSION_SECRET`, `CF_ACCOUNT_ID`, `CF_API_TOKEN` (statistiques).
- Routes publiques : `/api/gallery/<jeton>` (+ `/accueil`, `/client`, `/favoris`, `/cover`, `/photo/<fichier>?variant=thumb|original`), `/api/espace`. Routes admin : `/api/admin/login`, `/stats`, `/galleries` (créer, modifier, photos, couverture HD, nouveau lien), `/mot-de-passe`.
- Déploiement : `cd worker && npx wrangler deploy` (compte Cloudflare de Nicolas), **ou** dans le tableau de bord Cloudflare : Workers → `galerie-api` → Modifier le code → coller tout `worker/src/index.js` → Déployer (c'est ce que fait Nicolas). Pas de clé Cloudflare dans les sessions Claude : le formulaire de secret ne marche pas depuis son téléphone (déc. 2026).

## Admin des galeries
`/galerie-admin/` : mot de passe = `ADMIN_PASSWORD` du Worker. Créer une galerie (mot de passe client généré), envoyer les photos, choisir la couverture (+ version HD), régénérer le lien, voir les favoris du client, e-mail prêt à envoyer.
**Même style que l'admin du site depuis le 22 décembre 2026** : cadre commun (`admin/js/cadre.js` : menu, icônes, messages ; `admin/tableau.css`), ce qui est propre aux galeries dans `galerie-admin/style.css`. Les galeries sont des **tuiles avec leur couverture** ; « Nouvelle galerie » ouvre une fenêtre ; `galerie-admin/#<identifiant>` ouvre directement une galerie (liens du tableau de bord). La mécanique (`app.js` : envoi, reprise, parties, mots de passe, couverture HD) n'a pas changé. Tous les identifiants HTML lus par `app.js` doivent rester dans `index.html`.

## Apparence (validée le 17 novembre 2026)
- `galerie/theme.css` (après `galerie/style.css` et `css/entete.css`) :
  - **liste « Vos shootings »** (classe `espace-neutre` posée dans le `<head>` quand il n'y a pas de `?g=`) : **exactement les couleurs du site** ;
  - **galeries** : même maison (barre, menu, titres en capitales, boutons pilule, jour/nuit) mais **lumière chaude** : ivoire « papier photo » `#efebe5`, nuit anthracite brun `#211e1b`, **doré en touches** (cœurs, « Tout télécharger », signature).
- Galerie d'exemple sans serveur (photos du site, fausses données) : `labo/galerie/` (reconstruite depuis `galerie/index.html`).

## Design des galeries : esprit Pixieset (EN LIGNE depuis le 8 décembre 2026)
- **Validé et publié** : direction **D**. `galerie/index.html` charge `pixieset.css` (après `theme.css`) et `editorial.js` (après `app.js`). `editorial.js` ajoute la classe `ed-d` **seulement quand l'adresse a `?g=`** : la liste « Vos shootings » garde son ancienne apparence (à refaire au même style, ainsi que l'admin des galeries, si Nicolas le demande).
- Téléphone (correction du 8 déc. après essai sur la vraie galerie « CBD - Safety Day ») : « Mes favoris (n) » devient « ♥ n » (`editorial.js` découpe le bouton en `.px-coeur` / `.px-mot` / `.px-par`, en gardant `#favoris-compte`) pour que le nom de la galerie tienne ; cœur et téléchargement sur les photos = icônes blanches sans fond (pas de `backdrop-filter`).
- **Disposition des photos = rangées alignées** (8 déc., Nicolas : « les dernières photos en bas ne sont pas alignées » avec les colonnes) : `renderGrid` → `creerTuile` + `disposerEnRangees` dans `galerie/app.js`. Les proportions sont lues sur les miniatures (cache `proportions`), par paquets de 12, quand on approche du bas (`.g-sentinelle`) ; chaque rangée remplit la largeur, la dernière est justifiée si presque pleine, sinon centrée. Changer de partie remonte au début des photos. Styles `.g-rangee` à la fin de `galerie/style.css`. Les anciennes colonnes `.g-col` ne sont plus créées.
- Tester la vraie galerie : seulement en ligne (le Worker refuse `localhost`), avec le lien `?g=` que donne Nicolas, en « invité ».
- Couverture plein écran, nom en capitales fines, boutons carrés au trait fin (« Voir les photos », « Je suis le client / invité ») ; mot de Nicolas en petit texte gris ; barre blanche collée en haut `.px-barre` (nom, outils, parties) ; photos en colonnes ; visionneuse sobre.

### Historique de la refonte (maquettes, 8 décembre 2026)
- 3 directions à comparer dans `labo/galerie/index.html?style=a|b|c` : **A Magazine** (couverture plein écran, titre en haut, photos en rythme 1·2·3), **B Galerie d'art** (couverture encadrée sur papier, photos entières dans des cadres identiques numérotés), **C Cinéma** (fond nuit, bandes noires, nom en générique, photos 3:2).
- Fichiers (chargés **seulement** par la page du labo pour l'instant) : `galerie/editorial.css` (base commune : grain, « & » en italique, mot de Nicolas en citation, chapitres), `galerie/directions.css` (les 3 directions, grille CSS centrée), `galerie/editorial.js` (classe `ed-a|b|c`, numéros et titre de chapitre, ordre de lecture des photos dans la grille, apparition au défilement ; ne modifie un texte que s'il change, sinon l'observateur boucle).
- 8 déc. : Nicolas n'aime pas A, B, C (« les couleurs et les boutons ») ; il aimait **l'affichage de Pixieset** → direction **D** (`?style=d`, `galerie/pixieset.css` ; `editorial.js` déplace la barre d'outils et les parties dans une barre blanche collée en haut `.px-barre`) : fond blanc, gris neutres, capitales fines espacées, boutons fins et carrés, colonnes de photos. `editorial.css` et `directions.css` ne s'appliquent pas à D (`:not(.ed-d)`).
- Demande de Nicolas : « cohérence, symétrie, beauté », digne de 2026. Après son choix : appliquer à « Vos shootings » et à l'admin des galeries, puis publier.

---
[← Table des matières](../SKILL.md)
