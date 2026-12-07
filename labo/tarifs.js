/* Maquette de la page Tarifs : tout vient de content/pages/services.json (prix, listes, questions, étapes). */
(function () {
  const app = document.getElementById("tarifs-app");
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const mini = (src, taille) => "images/tailles/" + src.replace(/^images\//, "").replace(/\.[a-z]+$/i, "") + "-" + taille + ".webp";
  const nombre = (prix) => parseInt(String(prix).replace(/[^\d]/g, ""), 10) || 0;
  const euros = (n) => n.toLocaleString("fr-BE") + " €";

  // Projets proposés au visiteur : « plan » = position de la formule conseillée dans la liste du site.
  const PROJETS = {
    particuliers: [
      { id: "mariage", nom: "Mariage", plan: 2, titre: "Un mariage se vit sur toute la journée", texte: "Préparatifs, cérémonie, soirée : je viens le temps qu'il faut. Je vous fais un devis sur mesure selon vos horaires et vos lieux." },
      { id: "couple", nom: "Couple", plan: 1, titre: "Une séance à deux, sans pression", texte: "Environ 2 heures, plusieurs lieux possibles si vous voulez changer de décor. Je vous guide sans vous figer." },
      { id: "portrait", nom: "Portrait", plan: 0, titre: "Un portrait simple et naturel", texte: "Environ 1 heure dans un lieu choisi ensemble. Idéal pour un portrait, un CV ou un souvenir." },
      { id: "evenement", nom: "Événement", plan: 2, titre: "Anniversaire, fête, journée d'entreprise", texte: "La durée et les lieux s'adaptent à votre événement. Dites-moi ce que vous prévoyez, je vous réponds avec un devis." },
    ],
    commerces: [
      { id: "photos", nom: "Photos de mon commerce", plan: 0, titre: "Des photos pour votre fiche Google et vos réseaux", texte: "Je viens sur place, on prépare ensemble la liste des photos utiles. Prenez la séance Complète si vous voulez aussi vos produits et votre équipe." },
      { id: "site", nom: "Un site web", plan: 2, titre: "Un site simple, moderne et rapide", texte: "Une page claire pour être trouvé, avec vos photos. Je vous prépare d'abord une maquette gratuite." },
      { id: "pack", nom: "Photos + site", plan: 3, titre: "Le plus économique : le pack Photo + Site", texte: "La séance Essentielle et le site vitrine ensemble, avec 40 € d'économie." },
    ],
  };

  let DATA = null;
  let univers = "particuliers";
  let projetId = {};
  let calc = { photo: "essentielle", site: true };

  const section = (tab, type) => (DATA.sections || []).find((s) => s.type === type && s.tab === tab);
  const tabInfo = (tab) => ((DATA.sections.find((s) => s.type === "onglets_tarifs") || {}).data || { tabs: [] }).tabs.find((t) => t.id === tab) || {};
  const lien = (titre) => "contact.html?formule=" + encodeURIComponent(titre) + "&pour=" + univers;

  const coche = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICONES = {
    galerie: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="7" width="22" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="14" r="2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5 22l7-6 5 4 4-3 6 5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    infini: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 16c-2-3-4-5-7-5a5 5 0 000 10c3 0 5-2 7-5s4-5 7-5a5 5 0 010 10c-3 0-5-2-7-5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    reponse: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="10" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M16 10v6l4 3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    lieu: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 27s8-7.5 8-13a8 8 0 10-16 0c0 5.500 8 13 8 13z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="16" cy="14" r="2.800" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
  };

  function carte(plan, i, conseille) {
    const devis = /devis/i.test(plan.price);
    const photo = plan.image
      ? `<img src="${esc(mini(plan.image, 800))}" alt="${esc(plan.alt || "")}" loading="lazy" style="object-position:${esc(plan.position || "50% 50%")}" />`
      : `<div class="tp-visuel-site" aria-hidden="true"><span></span><span></span><span></span></div>`;
    return `
    <article class="tp-carte${plan.highlight ? " est-phare" : ""}${conseille === i ? " est-conseillee" : ""}" data-i="${i}">
      <div class="tp-carte-photo">${photo}${plan.badge ? `<span class="tp-badge">${esc(plan.badge)}</span>` : ""}${conseille === i ? '<span class="tp-conseil">Conseillée pour vous</span>' : ""}</div>
      <div class="tp-carte-corps">
        <h3>${esc(plan.title)}</h3>
        ${plan.subtitle ? `<p class="tp-sous">${esc(plan.subtitle)}</p>` : ""}
        <p class="tp-prix"><strong class="${devis ? "est-devis" : ""}">${esc(plan.price)}</strong>${plan.price_suffix ? `<small>${esc(plan.price_suffix)}</small>` : ""}</p>
        <ul>${plan.features.map((f) => `<li>${coche}<span>${esc(f)}</span></li>`).join("")}</ul>
        <a class="btn ${conseille === i || plan.highlight ? "btn-primary" : "btn-contour"}" href="${esc(lien(plan.title))}">${esc(plan.cta_label)}</a>
      </div>
    </article>`;
  }

  function composeur(plans) {
    const ess = plans[0], comp = plans[1], vit = plans[2], pack = plans[3];
    const pEss = nombre(ess.price), pComp = nombre(comp.price), pVit = nombre(vit.price), pPack = nombre(pack.price);
    const photoPrix = calc.photo === "essentielle" ? pEss : calc.photo === "complete" ? pComp : 0;
    const somme = photoPrix + (calc.site ? pVit : 0);
    const estPack = calc.photo === "essentielle" && calc.site;
    const total = estPack ? pPack : somme;
    const lignes = [];
    if (calc.photo !== "aucune") lignes.push([calc.photo === "essentielle" ? ess.title : comp.title, photoPrix]);
    if (calc.site) lignes.push([vit.title, pVit]);
    const titreFormule = estPack ? pack.title : lignes.map((l) => l[0]).join(" + ");
    return `
    <section class="tp-compose" aria-labelledby="tp-compose-t">
      <div class="tp-compose-gauche">
        <p class="tp-eyebrow">Composez votre offre</p>
        <h2 id="tp-compose-t">Photos, site… ou les deux</h2>
        <fieldset><legend>Vos photos</legend>
          <div class="tp-choix">
            ${[["essentielle", ess.title, ess.price], ["complete", comp.title, comp.price], ["aucune", "Pas de photos", ""]]
              .map(([v, t, p]) => `<button type="button" class="tp-pilule" data-photo="${v}" aria-pressed="${calc.photo === v}"><span>${esc(t)}</span>${p ? `<em>${esc(p)}</em>` : ""}</button>`).join("")}
          </div>
        </fieldset>
        <fieldset><legend>Votre site</legend>
          <div class="tp-choix">
            <button type="button" class="tp-pilule" data-site="1" aria-pressed="${calc.site}"><span>${esc(vit.title)}</span><em>${esc(vit.price)}</em></button>
            <button type="button" class="tp-pilule" data-site="0" aria-pressed="${!calc.site}"><span>Pas de site</span></button>
          </div>
        </fieldset>
      </div>
      <div class="tp-compose-droite" aria-live="polite">
        ${lignes.length ? `
        <p class="tp-ticket-titre">Votre sélection</p>
        <ul class="tp-ticket">${lignes.map(([t, p]) => `<li><span>${esc(t)}</span><b>${euros(p)}</b></li>`).join("")}
          ${estPack ? `<li class="tp-reduc"><span>Pack Photo + Site</span><b>− ${euros(somme - pPack)}</b></li>` : ""}
        </ul>
        <p class="tp-total"><span>Total</span><strong>${euros(total)}</strong></p>
        <p class="tp-note-prix">Prix TVA comprise.</p>
        <a class="btn btn-primary" href="${esc(lien(titreFormule))}">Demander cette offre</a>`
        : `<p class="tp-vide">Choisissez des photos ou un site pour voir le prix.</p>`}
      </div>
    </section>`;
  }

  function devisParticulier() {
    return `
    <section class="tp-devis" aria-labelledby="tp-devis-t">
      <div>
        <p class="tp-eyebrow">Mariage · Événement</p>
        <h2 id="tp-devis-t">Un devis clair, sans surprise</h2>
        <p>Chaque mariage est différent. Dites-moi la date, le lieu et le déroulé de votre journée : je vous réponds sous 48 h avec un devis personnalisé.</p>
      </div>
      <ol>
        <li><b>1</b><span>Vous m'écrivez la date, le lieu et vos envies</span></li>
        <li><b>2</b><span>Je vous envoie un devis sous 48 h</span></li>
        <li><b>3</b><span>Un acompte bloque la date, le solde se règle le jour J</span></li>
      </ol>
      <a class="btn btn-primary" href="${esc(lien("Sur devis"))}">Demander un devis</a>
    </section>`;
  }

  function inclus() {
    return `
    <section class="tp-inclus" aria-label="Toujours inclus">
      <ul>
        <li>${ICONES.galerie}<b>Galerie privée en ligne</b><span>Vos photos rien qu'à vous, à télécharger en un geste</span></li>
        <li>${ICONES.infini}<b>Aucune limite de photos</b><span>Quelle que soit la formule choisie</span></li>
        <li>${ICONES.reponse}<b>Réponse sous 48 h</b><span>Par email, WhatsApp ou Instagram</span></li>
        <li>${ICONES.lieu}<b>Autour d'Ath et plus loin</b><span>Wallonie et Bruxelles, frais annoncés à l'avance</span></li>
      </ul>
    </section>`;
  }

  function questions(faq) {
    if (!faq) return "";
    return `
    <section class="tp-faq" aria-labelledby="tp-faq-t">
      <h2 id="tp-faq-t">${esc(faq.data.title || "Questions fréquentes")}</h2>
      <div>${faq.data.items.map((q) => `<details><summary>${esc(q.question)}</summary><p>${esc(q.answer)}</p></details>`).join("")}</div>
    </section>`;
  }

  function etapes(e) {
    if (!e) return "";
    return `
    <section class="tp-etapes" aria-labelledby="tp-etapes-t">
      <p class="tp-eyebrow">${esc(e.data.eyebrow || "")}</p>
      <h2 id="tp-etapes-t">${esc(e.data.title)}</h2>
      <ol>${e.data.steps.map((s, i) => `<li><b>0${i + 1}</b><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join("")}</ol>
    </section>`;
  }

  function dessiner() {
    const info = tabInfo(univers);
    const plans = (section(univers, "tarifs") || { data: { plans: [] } }).data.plans;
    const projets = PROJETS[univers];
    const pid = projetId[univers] || projets[0].id;
    const projet = projets.find((p) => p.id === pid) || projets[0];
    const conseille = projet.plan;
    const planConseille = plans[conseille];

    app.innerHTML = `
    <section class="tp-ouverture">
      <div class="container tp-ouverture-in">
        <div class="tp-ouverture-texte">
          <p class="tp-eyebrow">Tarifs · Photographe à Ath</p>
          <h1>Mes tarifs, <em>en clair</em></h1>
          <p class="tp-chapo">${esc(info.text || "")}</p>
          <div class="tp-bascule" role="group" aria-label="Vous êtes">
            <button type="button" data-u="particuliers" aria-pressed="${univers === "particuliers"}">Particulier</button>
            <button type="button" data-u="commerces" aria-pressed="${univers === "commerces"}">Commerce</button>
          </div>
        </div>
        <figure class="tp-ouverture-photo"><img src="${esc(mini(info.image || "images/mariages/baiser-cortege.jpg", 1200))}" alt="${esc(info.alt || "")}" style="object-position:${esc(info.position || "50% 50%")}" /></figure>
      </div>
    </section>

    <section class="tp-choix-projet container" aria-labelledby="tp-projet-t">
      <h2 id="tp-projet-t">Quel est votre projet ?</h2>
      <div class="tp-projets" role="tablist">
        ${projets.map((p) => `<button type="button" role="tab" class="tp-projet" data-p="${p.id}" aria-selected="${p.id === projet.id}">${esc(p.nom)}</button>`).join("")}
      </div>
      <div class="tp-reco" aria-live="polite">
        <div>
          <h3>${esc(projet.titre)}</h3>
          <p>${esc(projet.texte)}</p>
        </div>
        <a class="tp-reco-lien" href="${esc(lien(planConseille.title))}">
          <small>Formule conseillée</small>
          <b>${esc(planConseille.title)}</b>
          <span>${esc(planConseille.price)}${planConseille.price_suffix ? " " + esc(planConseille.price_suffix) : ""} →</span>
        </a>
      </div>
    </section>

    <section class="container tp-formules" aria-label="Toutes les formules">
      <div class="tp-grille tp-grille-${plans.length}">${plans.map((p, i) => carte(p, i, conseille)).join("")}</div>
      ${(section(univers, "tarifs").data.note) ? `<p class="tp-note">${esc(section(univers, "tarifs").data.note)}</p>` : ""}
    </section>

    <div class="container">
      ${univers === "commerces" ? composeur(plans) : devisParticulier()}
      ${inclus()}
      ${etapes(section(univers, "etapes"))}
      ${questions(section(univers, "faq"))}
      <section class="tp-fin">
        <h2>Une question avant de choisir ?</h2>
        <p>Décrivez-moi votre projet en quelques mots, je vous conseille la formule la plus adaptée.</p>
        <a class="btn btn-primary" href="contact.html?pour=${univers}">Me contacter</a>
      </section>
    </div>`;

    app.querySelectorAll("[data-u]").forEach((b) => b.addEventListener("click", () => {
      if (window.Univers) window.Univers.definir(b.dataset.u);
    }));
    app.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => {
      projetId[univers] = b.dataset.p;
      dessiner();
      const cible = app.querySelector(".tp-reco");
      if (cible && window.matchMedia("(max-width: 800px)").matches) cible.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }));
    app.querySelectorAll("[data-photo]").forEach((b) => b.addEventListener("click", () => { calc.photo = b.dataset.photo; dessiner(); }));
    app.querySelectorAll("[data-site]").forEach((b) => b.addEventListener("click", () => { calc.site = b.dataset.site === "1"; dessiner(); }));
  }

  function courant() {
    const u = document.documentElement.dataset.univers;
    return u === "commerces" ? "commerces" : "particuliers";
  }

  fetch("content/pages/services.json").then((r) => r.json()).then((d) => {
    DATA = d;
    univers = courant();
    dessiner();
    new MutationObserver(() => {
      if (courant() !== univers) { univers = courant(); dessiner(); }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-univers"] });
  });
})();
