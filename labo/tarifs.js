/* Maquette v3 des tarifs : une page d'accueil des tarifs (un choix par type de projet)
   + une page de formules par type de projet, avec des prix fixes.
   Prix connus : content/pages/services.json. prix: null = « à compléter » par Nicolas. */
(function () {
  const app = document.getElementById("tarifs-app");
  const vue = app.dataset.vue;
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const img = (chemin, taille) => `images/tailles/${chemin}-${taille}.webp`;
  const nb = (prix) => parseInt(String(prix).replace(/[^\d]/g, ""), 10);
  const prixHtml = (p) => (p == null ? '<span class="tp-a-completer" title="Prix à compléter par Nicolas">… €</span>' : esc(p));
  const coche = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const fleche = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4 10h11M11 5.500l4.500 4.500-4.500 4.500" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // ---------- Options (grille de l'app de gestion, décembre 2026) ----------
  const CATALOGUE = {
    heure: ["Heure supplémentaire sur place", "70 €", "par heure"],
    lieu: ["Lieu supplémentaire", "30 €", ""],
    express: ["Livraison express (photos sous 48 h)", "50 €", ""],
  };
  const DEPLACEMENT = ["Déplacement", "Gratuit jusqu'à 15 km d'Ath", "puis 0,40 € par km, aller-retour"];
  const OPTIONS = (cles) => [...cles.map((c) => CATALOGUE[c]), DEPLACEMENT];

  // ---------- Les projets ----------
  function projets(services) {
    const plans = (tab) => (services.sections.find((s) => s.type === "tarifs" && s.tab === tab) || { data: { plans: [] } }).data.plans;
    const P = plans("particuliers"), C = plans("commerces");
    const trouve = (liste, re) => liste.find((p) => re.test(p.title)) || {};
    const dec = trouve(P, /découverte/i), comp = trouve(P, /complète/i);
    const ess = trouve(C, /essentielle/i), cc = trouve(C, /complète/i), site = trouve(C, /site vitrine/i), pack = trouve(C, /pack/i);
    return {
      particuliers: [
        {
          id: "mariage", nom: "Mariage", photo: "mariages/premiere-danse-etincelles", position: "50% 40%",
          pourqui: "De la cérémonie à l'ouverture du bal",
          formules: [
            { nom: "Cérémonie", duree: "Environ 2 h 30", prix: "300 €", inclus: ["Mairie ou église", "Les photos de groupe", "Votre séance de couple"] },
            { nom: "Demi-journée", duree: "Environ 5 h 30", prix: "590 €", phare: true, inclus: ["Préparatifs ou cérémonie", "Le vin d'honneur", "Photos de groupe et de couple"] },
            { nom: "Journée complète", duree: "Environ 10 h", prix: "990 €", inclus: ["Des préparatifs à l'ouverture du bal", "Tous les moments clés", "Photos de groupe et de couple"] },
          ],
          options: OPTIONS(["heure", "express"]),
          note: "Un acompte de 30 % bloque la date, le solde se règle le jour J.",
        },
        {
          id: "seance", nom: "Séance photo", photo: "portfolio/portraits/img1", position: "50% 55%",
          pourqui: "Portrait, couple, famille",
          formules: [
            { nom: dec.title, duree: "Environ 1 h", prix: dec.price, inclus: ["1 lieu", "Idéal pour un portrait ou une photo de profil", "Galerie privée en ligne"] },
            { nom: comp.title, duree: "Environ 2 h", prix: comp.price, phare: true, inclus: ["Plusieurs lieux possibles", "Idéal pour un couple ou une famille", "Galerie privée en ligne"] },
          ],
          options: OPTIONS(["lieu", "express"]),
        },
        {
          id: "evenement", nom: "Événement", photo: "mariages/sortie-confettis", position: "50% 45%",
          pourqui: "Anniversaire, baptême, communion, fête, entreprise",
          formules: [
            { nom: "2 heures", duree: "Jusqu'à 2 h sur place", prix: "200 €", inclus: ["Anniversaire, baptême, communion", "Photos de groupe et d'ambiance", "Galerie privée en ligne"] },
            { nom: "4 heures", duree: "Jusqu'à 4 h sur place", prix: "360 €", phare: true, inclus: ["Tout l'événement ou presque", "Photos de groupe et d'ambiance", "Galerie privée en ligne"] },
            { nom: "6 heures", duree: "Jusqu'à 6 h sur place", prix: "490 €", inclus: ["Fête, soirée, journée d'entreprise", "Photos de groupe et d'ambiance", "Galerie privée en ligne"] },
          ],
          options: OPTIONS(["heure", "express"]),
        },
      ],
      commerces: [
        {
          id: "photos-commerce", nom: "Photos de votre commerce", photo: "commerces/salon-vue-ensemble", position: "50% 45%",
          pourqui: "Pour Google, vos réseaux et votre site",
          formules: [
            { nom: ess.title, duree: "Environ 1 h sur place", prix: ess.price, inclus: ["Liste des photos préparée ensemble", "Photos retouchées, prêtes à publier", "Utilisation publicitaire incluse"] },
            { nom: cc.title, duree: "Environ 2 h sur place", prix: cc.price, phare: true, inclus: ["Votre lieu, vos produits et votre équipe", "Liste des photos préparée ensemble", "Utilisation publicitaire incluse"] },
          ],
          options: OPTIONS(["express"]),
          note: "Prix TVA comprise.",
        },
        {
          id: "site", nom: "Site web", photo: "formules/site-vitrine", position: "50% 50%",
          pourqui: "Un site simple pour être trouvé",
          formules: [
            { nom: site.title, duree: "Votre site en une page", prix: site.price, inclus: ["Moderne et rapide", "Adapté à tous les écrans", "Maquette gratuite avant de commencer"] },
            { nom: pack.title, duree: "Photos + site", prix: pack.price, barre: pack.price_suffix, phare: true, inclus: ["Séance Essentielle incluse", "Site vitrine 1 page inclus", "40 € d'économie"] },
          ],
          note: "Prix TVA comprise.",
        },
      ],
    };
  }

  const aPartirDe = (p) => {
    const prix = p.formules.map((f) => f.prix).filter((x) => x != null).map(nb);
    return prix.length === p.formules.length ? Math.min(...prix) + " €" : null;
  };
  const lienDetail = (u, p) => `labo/tarifs-detail.html?pour=${u}&projet=${p.id}`;
  const lienContact = (u, titre) => `contact.html?formule=${encodeURIComponent(titre)}&pour=${u}`;

  // ---------- Page « Tarifs » : choisir son projet ----------
  function accueil(P, u) {
    const liste = P[u];
    app.innerHTML = `
    <section class="tp-tete container">
      <p class="tp-eyebrow">Tarifs</p>
      <h1>Mes <em>tarifs</em></h1>
      <p class="tp-chapo">Choisissez votre projet pour voir les formules et leurs prix.</p>
      <div class="tp-bascule" role="group" aria-label="Vous êtes">
        <button type="button" data-u="particuliers" aria-pressed="${u === "particuliers"}">Particulier</button>
        <button type="button" data-u="commerces" aria-pressed="${u === "commerces"}">Commerce</button>
      </div>
    </section>
    <section class="container tp-projets-grille tp-n${liste.length}" aria-label="Vos projets">
      ${liste.map((p) => `
      <a class="tp-tuile" href="${esc(lienDetail(u, p))}">
        <img src="${esc(img(p.photo, 800))}" alt="" loading="lazy" style="object-position:${esc(p.position)}" />
        <span class="tp-tuile-voile"></span>
        <span class="tp-tuile-texte">
          <b>${esc(p.nom)}</b>
          <small>${esc(p.pourqui)}</small>
          <span class="tp-tuile-prix">dès ${aPartirDe(p) ? esc(aPartirDe(p)) : prixHtml(null)}</span>
          <span class="tp-tuile-lien">Voir les formules ${fleche}</span>
        </span>
      </a>`).join("")}
    </section>
    <section class="container tp-bas">
      <p class="tp-aide">Pas sûr de votre choix ? <a href="contact.html?pour=${u}">Écrivez-moi</a>, je vous conseille.</p>
    </section>`;
    app.querySelectorAll("[data-u]").forEach((b) => b.addEventListener("click", () => window.Univers && window.Univers.definir(b.dataset.u)));
  }

  // ---------- Page d'un projet : ses formules ----------
  function detail(P, u, id, faq) {
    const p = P[u].find((x) => x.id === id) || P[u][0];
    document.title = `Tarifs ${p.nom} – Nicolas Leveugle, photographe à Ath (maquette)`;
    const autres = P[u].filter((x) => x !== p);
    app.innerHTML = `
    <section class="container tp-fil"><a href="labo/tarifs.html?pour=${u}">← Tous les tarifs</a></section>
    <section class="container tp-detail-tete">
      <div>
        <p class="tp-eyebrow">Tarifs · ${u === "commerces" ? "Commerce" : "Particulier"}</p>
        <h1>${esc(p.nom)}</h1>
        <p class="tp-chapo">${esc(p.pourqui)}.</p>
      </div>
      <figure><img src="${esc(img(p.photo, 1200))}" alt="" style="object-position:${esc(p.position)}" /></figure>
    </section>

    <section class="container tp-formules" aria-label="Les formules">
      <div class="tp-grille tp-n${p.formules.length}">
        ${p.formules.map((f) => `
        <article class="tp-carte${f.phare ? " est-phare" : ""}">
          ${f.phare ? '<p class="tp-badge">Le plus choisi</p>' : ""}
          <h2>${esc(f.nom)}</h2>
          <p class="tp-duree">${esc(f.duree)}</p>
          <p class="tp-prix"><strong>${f.prix == null ? prixHtml(null) : nb(f.prix) + " €"}</strong>${f.barre ? `<small>${esc(f.barre)}</small>` : ""}</p>
          <ul>${f.inclus.map((x) => `<li>${coche}<span>${esc(x)}</span></li>`).join("")}</ul>
          <a class="btn ${f.phare ? "btn-primary" : "btn-contour"}" href="${esc(lienContact(u, f.nom))}">Réserver</a>
        </article>`).join("")}
      </div>
      <p class="tp-inclus">Toujours inclus : <span>galerie privée en ligne</span><span>aucune limite de photos</span><span>réponse sous 48&nbsp;h</span></p>
      ${!p.options && p.note ? `<p class="tp-note">${esc(p.note)}</p>` : ""}
    </section>

    ${p.options ? `
    <section class="container tp-options" aria-labelledby="tp-opt-t">
      <h2 id="tp-opt-t">Options</h2>
      <ul>${p.options.map(([n, prix, unite]) => `<li><span>${esc(n)}</span><b>${prixHtml(prix)}${unite ? ` <small>${esc(unite)}</small>` : ""}</b></li>`).join("")}</ul>
      ${p.note ? `<p class="tp-note">${esc(p.note)}</p>` : ""}
    </section>` : ""}

    ${faq ? `
    <section class="container tp-faq" aria-labelledby="tp-faq-t">
      <h2 id="tp-faq-t">Vos questions</h2>
      ${faq.data.items.slice(0, 4).map((q) => `<details><summary>${esc(q.question)}</summary><p>${esc(q.answer)}</p></details>`).join("")}
    </section>` : ""}

    <section class="container tp-autres" aria-label="Autres tarifs">
      <p class="tp-eyebrow">Voir aussi</p>
      <div>${autres.map((x) => `<a href="${esc(lienDetail(u, x))}"><span>${esc(x.nom)}</span><small>dès ${aPartirDe(x) ? esc(aPartirDe(x)) : prixHtml(null)}</small>${fleche}</a>`).join("")}</div>
    </section>`;
  }

  const courant = () => (document.documentElement.dataset.univers === "commerces" ? "commerces" : "particuliers");
  fetch("content/pages/services.json").then((r) => r.json()).then((services) => {
    const P = projets(services);
    const id = new URLSearchParams(location.search).get("projet");
    const faqDe = (u) => services.sections.find((s) => s.type === "faq" && s.tab === u);
    const pourUrl = new URLSearchParams(location.search).get("pour");
    let u = vue === "detail" && /^(particuliers|commerces)$/.test(pourUrl || "") ? pourUrl : courant();
    const dessiner = () => (vue === "detail" ? detail(P, u, id, faqDe(u)) : accueil(P, u));
    dessiner();
    new MutationObserver(() => {
      if (courant() === u) return;
      u = courant();
      if (vue === "detail") location.href = `labo/tarifs.html?pour=${u}`;
      else dessiner();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-univers"] });
  });
})();
