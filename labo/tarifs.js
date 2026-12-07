/* Maquette v2 de la page Tarifs : simple. Un choix (Particulier / Commerce), 3 cartes, un bouton par carte.
   Les prix et listes viennent de content/pages/services.json. */
(function () {
  const app = document.getElementById("tarifs-app");
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const mini = (src, taille) => "images/tailles/" + src.replace(/^images\//, "").replace(/\.[a-z]+$/i, "") + "-" + taille + ".webp";

  // « Pour qui » : une ligne par carte pour savoir tout de suite laquelle me concerne.
  const POUR_QUI = {
    "Formule découverte": "Portrait, photo de profil, petit souvenir",
    "Formule complète": "Couple, famille, séance en plusieurs lieux",
    "Sur devis": "Mariage, événement, entreprise",
    "Séance Essentielle": "Des photos pour Google et vos réseaux",
    "Séance Complète": "Votre lieu, vos produits et votre équipe",
    "Pack Photo + Site": "Photos et site vitrine, tout en un",
  };
  const NOM = { "Sur devis": "Mariage & événements" };

  let DATA = null;
  let univers = "particuliers";
  const sec = (tab, type) => (DATA.sections || []).find((s) => s.type === type && s.tab === tab);
  const lien = (titre) => "contact.html?formule=" + encodeURIComponent(titre) + "&pour=" + univers;
  const coche = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function carte(p) {
    const devis = /devis/i.test(p.price);
    return `
    <article class="tp-carte${p.highlight ? " est-phare" : ""}">
      ${p.highlight ? `<p class="tp-badge">${esc(p.badge || "Le plus choisi")}</p>` : ""}
      <div class="tp-carte-photo"><img src="${esc(mini(p.image, 800))}" alt="${esc(p.alt || "")}" loading="lazy" style="object-position:${esc(p.position || "50% 50%")}" /></div>
      <div class="tp-carte-corps">
        <h3>${esc(NOM[p.title] || p.title)}</h3>
        <p class="tp-pourqui">${esc(POUR_QUI[p.title] || p.subtitle || "")}</p>
        <p class="tp-prix">${devis ? '<strong class="est-devis">Sur devis</strong>' : `<strong>${esc(p.price)}</strong>`}${!devis && p.price_suffix ? `<small>${esc(p.price_suffix)}</small>` : ""}</p>
        <ul>${p.features.slice(0, 3).map((f) => `<li>${coche}<span>${esc(f)}</span></li>`).join("")}</ul>
        <a class="btn ${p.highlight ? "btn-primary" : "btn-contour"}" href="${esc(lien(p.title))}">${devis ? "Demander un devis" : "Réserver cette formule"}</a>
      </div>
    </article>`;
  }

  function dessiner() {
    const t = sec(univers, "tarifs");
    let plans = t ? t.data.plans.slice() : [];
    let siteSeul = null;
    if (univers === "commerces") {
      // 3 cartes seulement : le site seul passe en une ligne sous les cartes.
      siteSeul = plans.find((p) => /site vitrine/i.test(p.title));
      plans = plans.filter((p) => p !== siteSeul);
      const pack = plans.find((p) => /pack/i.test(p.title));
      if (pack && !pack.image) { pack.image = "images/commerces/salon-vue-ensemble.jpg"; pack.position = "50% 45%"; pack.alt = "Le salon de barbier vu en entier"; }
    }
    const faq = sec(univers, "faq");
    const commerce = univers === "commerces";

    app.innerHTML = `
    <section class="tp-tete container">
      <p class="tp-eyebrow">Tarifs</p>
      <h1>Combien ça coûte ?</h1>
      <p class="tp-chapo">${commerce ? "Des prix fixes, TVA comprise. Choisissez une formule, je vous réponds sous 48 h." : "Des prix fixes et sans surprise. Choisissez une formule, je vous réponds sous 48 h."}</p>
      <div class="tp-bascule" role="group" aria-label="Les tarifs pour">
        <button type="button" data-u="particuliers" aria-pressed="${!commerce}">Particulier</button>
        <button type="button" data-u="commerces" aria-pressed="${commerce}">Commerce</button>
      </div>
    </section>

    <section class="container tp-formules" aria-label="Les formules">
      <div class="tp-grille">${plans.map(carte).join("")}</div>
      ${siteSeul ? `<p class="tp-extra">Seulement un site vitrine ? <b>${esc(siteSeul.price)}</b> — <a href="${esc(lien(siteSeul.title))}">en parler</a></p>` : ""}
      <p class="tp-inclus">Toujours inclus : <span>galerie privée en ligne</span><span>aucune limite de photos</span><span>déplacements autour d'Ath</span></p>
    </section>

    ${faq ? `
    <section class="container tp-faq" aria-labelledby="tp-faq-t">
      <h2 id="tp-faq-t">Vos questions</h2>
      ${faq.data.items.slice(0, 5).map((q) => `<details><summary>${esc(q.question)}</summary><p>${esc(q.answer)}</p></details>`).join("")}
    </section>` : ""}

    <section class="container tp-fin">
      <h2>Vous hésitez ?</h2>
      <p>Dites-moi votre projet en deux lignes, je vous conseille la bonne formule.</p>
      <a class="btn btn-contour" href="contact.html?pour=${univers}">M'écrire</a>
    </section>`;

    app.querySelectorAll("[data-u]").forEach((b) => b.addEventListener("click", () => window.Univers && window.Univers.definir(b.dataset.u)));
  }

  const courant = () => (document.documentElement.dataset.univers === "commerces" ? "commerces" : "particuliers");
  fetch("content/pages/services.json").then((r) => r.json()).then((d) => {
    DATA = d;
    univers = courant();
    dessiner();
    new MutationObserver(() => { if (courant() !== univers) { univers = courant(); dessiner(); } })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-univers"] });
  });
})();
