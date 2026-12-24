# Conditions de Nicolas

Source de vérité des règles fixées par Nicolas. Ajouter les nouvelles en haut, avec la date.

**22 décembre 2026** (nouveau site, **validé et mis en ligne** le même soir)
- **L'admin** : dans le même style que le site, mais « en mode dashboard », d'après sa vidéo (Starloom : une feuille blanche qui se divise en cartes, chiffres qui montent, menu à gauche). On peut le **publier directement** sans maquette : « je suis le seul à le voir ».
- **Pas de galerie sur le site.** « Je préfère montrer quelques photos avec des textes, de façon présentable, plutôt qu'une galerie avec plein de photos. » Et **ne jamais mélanger commerce et privé**.
- **Pas de description sous les photos** (le texte alternatif pour Google et les malvoyants reste, invisible).
- **Accueil court** : le détail va sur la page dédiée au sujet, pour qu'elle ait quelque chose à dire. Une info = une seule place.
- **Pas de barre de recherche** (« pas utile »).

**21 décembre 2026**
- **Nouveau design du site** : « futuriste plutôt que classique et comme tout le monde » ; **formes douces et rondes, il n'aime pas le côté « carré » des boutons** ; il « kiffe » le site du croissant (« doux, attirant, vraiment pensé pour le futur ») : un objet seul sur une page claire, qui se transforme au défilement. Penser **ordinateur, tablette et téléphone**. (Pour les galeries clients, le style Pixieset du 8 décembre reste en place tant qu'il ne demande pas de les accorder.)
- On peut prendre des photos dans les **galeries clients** avec les liens qu'il donne (jamais son mot de passe) ; avant une mise en ligne, lui rappeler de vérifier l'accord des personnes ; effacer les noms lisibles.
- **Tarifs, option A (choisie par Nicolas)** : on affiche les prix des prestations fixes (mariage, séance, événement, séances commerce Essentielle et Complète) ; **le site internet est uniquement « sur devis »** (aucun prix affiché : « l'offre dépend du site à faire, c'est plus pro ») et une carte **« Sur mesure : sur devis »** s'ajoute aux photos de commerce (journée, plusieurs lieux, produits, événement d'entreprise). Remplace la règle du 7 décembre « aucun sur devis » pour ces deux cas seulement. Le pack Photo + Site disparaît (« Site + photos » sur devis). « Entreprise » sort des événements particuliers. La phrase « Prix TVA comprise » est **fausse** (Nicolas est en franchise de TVA) : remplacée par « TVA non applicable : régime particulier de franchise des petites entreprises ». Demande : refaire les pages de tarifs « professionnel, attirant, beau, qui donne envie d'en savoir plus et de me contacter ». **Validé et mis en ligne le même jour, version 2 avec le questionnaire** (« le client compose par rapport à son commerce, il se sent inclus dans le devis ») : pas de fausses formules « sur devis » ; chaque page de tarifs se lit comme un récit (voir chapitre 3). Le prix du site (490 €) reste seulement dans l'app de gestion, pour préparer les devis.

**25 novembre 2026**
- **Prix commerce proches des prix particulier (2 décembre 2026, demande de Nicolas : un restaurant avait vu les prix « particulier » et voulait la même chose ; « rester dans la même zone de prix »)** : même durée = petit supplément, expliqué sur chaque carte et dans la FAQ « Pourquoi un prix différent des particuliers ? » (liste des photos préparée ensemble, formats Google / réseaux / site, utilisation publicitaire incluse). Commerces : **Séance Essentielle 150 €** (environ 1 h ; particulier 120 €), **Séance Complète 280 €** (environ 2 h ; la formule complète particulier dit aussi « Environ 2h de séance » ; particulier 240 €), site vitrine 490 €, **pack 600 €** (« au lieu de 640 € » = somme des deux formules). 4 cartes → grille 2 × 2 sur ordinateur (`.pricing-grid:has(> :nth-child(4))` dans `css/style.css`). Mêmes prix dans l'app (`VERSION_TARIFS` 8) et dans la fiche Google de l'accueil (`index.html`).
- **Site vitrine à prix attractif (demande de Nicolas : « baisse les prix de mes ventes de site vitrine à un prix attractif »)** : site vitrine 1 page **490 €** (au lieu de 1 000 €), pack Photo + Site **640 €** (au lieu de 740 € séparément : site + séance 250 € − 100 €). Mêmes prix dans l'app de gestion. Pas de prix barré « au lieu de 1 000 € » (règle belge des annonces de réduction : le prix de référence doit être le plus bas des 30 derniers jours) ; le « au lieu de 740 € » du pack compare seulement à la somme des deux formules.

**8 décembre 2026**
- Galeries clients : **affichage dans l'esprit de Pixieset** (fond blanc, gris neutres, boutons fins et carrés) ; il n'aimait pas les couleurs chaudes ni les boutons arrondis. Toujours vérifier que les textes sont beaux sur ordinateur **et** téléphone.

**7 décembre 2026**
- **Tarifs** : aucun « sur devis » (le client doit voir que les prix sont les mêmes pour tous) ; page Tarifs = un choix par projet, puis une page de formules par projet. **Pas de phrases du genre « aucun frais caché », « les mêmes prix pour tous »** (Nicolas les trouve douteuses).
- **Prix (identiques dans l'app de gestion, dépôt `mini-entreprise-ia`, `app-web/src/lib/tarifs.ts`)** : séance découverte 120 €, complète **200 €** (comme l'événement de 2 h) ; mariage 300 / 590 / 990 € ; événement 2 h 200 €, 4 h 360 €, 6 h 490 € ; commerce Essentielle 150 €, Complète **230 €** (même écart de 30 € qu'en 1 h), site vitrine 490 €, pack 600 € (au lieu de 640 €) ; options : lieu supplémentaire 30 € ; déplacement gratuit jusqu'à 15 km d'Ath puis 0,40 €/km aller-retour ; acompte 30 %. **Plus d'heure supplémentaire ni de livraison express.** Un changement de prix se fait aux deux endroits.

**17 novembre 2026**
- **Nouveaux tarifs (validés par Nicolas, cohérence avec l'app de gestion)** : particuliers découverte 120 €, complète 240 € ; commerces séance photo 250 €, site vitrine 1 page 1 000 €, pack Photo + Site 1 150 € (au lieu de 1 250 €) — remplacés le 25 novembre 2026 (voir plus haut). Prix dans `content/pages/services.json` (et les `<head>` de `services.html`) ; `outils/version-texte.mjs` recopie la version texte et la fiche Google (accueil).
- Le site entier suit le style de l'accueil (jour/nuit, en-tête et menu identiques partout, plus de doré). Admin accordé au site.
- Mode nuit ni noir ni trop clair : `#1c1c1f`. Mode jour pas blanc pur : `#ededf0`.
- Une seule icône jour/nuit (lune en jour, soleil en nuit).
- Espace client : la liste « Vos shootings » = couleurs du site ; les galeries gardent une **touche chaude** (ivoire, doré discret).
- Accueil = pile de Polaroïds sur téléphone **et** ordinateur ; le film 3D de l'appareil photo est abandonné.
- Appliquer les **règles de webdesign** : pas de page chargée, un point d'attention, de l'espace, pas de vide inutile, mobile d'abord.
- Effets au défilement : **fluides, à la vitesse du doigt** (« même vitesse que le reste de la page »), jamais saccadés.
- Éviter les longs calculs (rendus 3D) quand une solution simple existe ; dire combien de temps ça prend avant de lancer.
- Pour économiser : lire **ce livre** plutôt que tout le code ; ne pas refaire de tests longs quand Nicolas dit qu'il vérifie lui-même.

**Plus anciennes (toujours valables)**
- Réponses **en français simple**, sans jargon ; Nicolas n'est pas développeur.
- Pour un changement important : maquette dans `labo/` d'abord ; **rien ne change en ligne tant que Nicolas n'a pas dit « validé »** (ou « mets en ligne »).
- Garder le contenu modifiable dans l'admin (`content/*.json`), le système Particulier/Commerce et le référencement.
- Galerie client : ne pas la changer sans son accord.
- Jamais de mot de passe, jeton ou clé dans la conversation (utiliser le formulaire sécurisé de la session).

---
[← Table des matières](../SKILL.md)
- **Contact, une question à la fois (24 décembre 2026, demande de Nicolas, d'après une vidéo : « chaque champ en plus est une raison de partir »)** : ne pas demander le budget en chiffres, le client **choisit sa formule** (prix en petit). Garder le style du site. L'ancienne « phrase à compléter » est abandonnée. Ne pas ajouter de champ obligatoire.
