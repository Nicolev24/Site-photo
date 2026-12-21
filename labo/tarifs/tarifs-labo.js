// Maquette « Tarifs, option A » (21 décembre 2026) — remplace les deux constructeurs de la page Tarifs.
// Chargé après js/sections-renderer.js : il réutilise ses outils (el, escapeHtml, resolveSrc…).
// Les pages de la maquette restent dans labo/tarifs/ ; le site en ligne n'est pas touché.
(function () {
  const LABO = "labo/tarifs/";
  const PAGE_LABO = { "tarifs-mariage": 1, "tarifs-seance-photo": 1, "tarifs-evenement": 1, "tarifs-photos-commerce": 1, "tarifs-site-web": 1 };
  const lien = (page, u) => (PAGE_LABO[page] ? LABO : "") + page + ".html?pour=" + encodeURIComponent(u);
  const lienTarifs = (u) => LABO + "services.html?pour=" + u;
  let contactInfos = null;
  const infos = (basePath) => contactInfos || (contactInfos = fetchJson(basePath, "content/contact.json").catch(() => ({})));

  const estDevis = (f) => f.devis || /devis/i.test(String(f.prix || ""));
  const prixDe = (p) => {
    const n = (p.formules || []).filter((f) => !estDevis(f)).map((f) => parseInt(String(f.prix || "").replace(/[^\d]/g, ""), 10)).filter((x) => x > 0);
    return n.length ? "dès " + Math.min(...n) + " €" : "Sur devis";
  };
  const img = (src, basePath, sizes, extra = "") =>
    `<img src="${resolveSrc(src, basePath)}"${attributsTaillesHtml(src, basePath, sizes)} alt="" loading="lazy" decoding="async"${extra} />`;

  function etapesHtml(p) {
    if (!(p.etapes || []).length) return "";
    return `<section class="tl-etapes" aria-labelledby="tl-et-t">
      <div class="container">
        <p class="tp-eyebrow">Comment ça se passe</p>
        <h2 id="tl-et-t">Simple, du premier message <em>aux photos</em></h2>
        <ol>${p.etapes.map((e, i) => `<li><span class="tl-num">${String(i + 1).padStart(2, "0")}</span><h3>${escapeHtml(e.titre)}</h3><p>${escapeHtml(e.texte)}</p></li>`).join("")}</ol>
      </div></section>`;
  }

  function appelHtml(p, basePath, c, image) {
    const u = p ? p.univers : universCourant() || "particuliers";
    const titre = p && p.devis_seulement ? "Voyons ce que votre site <em>pourrait être</em>" : "Parlons de <em>votre projet</em>";
    const bouton = p && p.devis_seulement ? "Demander ma maquette offerte" : "Me contacter";
    const formule = p ? `&formule=${encodeURIComponent(p.devis_seulement ? "Site web (devis)" : p.nom)}` : "";
    return `<section class="tl-appel">
      ${img(image, basePath, "100vw", ' aria-hidden="true"')}
      <div class="tl-appel-voile"></div>
      <div class="container tl-appel-texte">
        <h2>${titre}</h2>
        <p>Dites-moi en quelques mots ce que vous imaginez. Je vous réponds personnellement${c.response_delay ? ", " + escapeHtml(String(c.response_delay).toLowerCase()) : ""}.</p>
        <div class="tl-boutons">
          <a class="btn tl-btn-clair" href="${resolveHref("contact.html", basePath)}?pour=${u}${formule}">${bouton}</a>
          ${c.whatsapp_url ? `<a class="btn tl-btn-contour" href="${escapeHtml(c.whatsapp_url)}" target="_blank" rel="noopener">Écrire sur WhatsApp</a>` : ""}
        </div>
      </div></section>`;
  }

  async function tarifsProjets(data, basePath) {
    const [tarifs, c] = await Promise.all([fetchJson(basePath, "content/tarifs.json"), infos(basePath)]);
    const u = universCourant() || "particuliers";
    const projets = (tarifs.projets || []).filter((p) => p.univers === u);
    const bascule = ["particuliers", "commerces"]
      .map((id) => `<button type="button" data-tp-univers="${id}" aria-pressed="${id === u}">${id === "commerces" ? "Commerce" : "Particulier"}</button>`)
      .join("");
    const chapo = u === "commerces"
      ? "Des photos et un site qui donnent envie de venir chez vous. Les séances ont un prix fixe ; un site, lui, se construit sur mesure."
      : "Mariage, séance ou événement : choisissez votre projet, toutes les formules et leurs prix sont détaillés.";
    const noeud = el("div", { class: "tarifs-page tl" }, `
      <section class="tp-tete container">
        <p class="tp-eyebrow">${escapeHtml(data.eyebrow || "Tarifs")}</p>
        <h1>${titreHtml(data.title || "Mes *tarifs*")}</h1>
        <p class="tp-chapo">${escapeHtml(chapo)}</p>
        <div class="tp-bascule" role="group" aria-label="Vous êtes">${bascule}</div>
      </section>
      <section class="container tp-projets-grille tp-n${projets.length}" aria-label="Vos projets">
        ${projets.map((p) => `
        <a class="tp-tuile" href="${escapeHtml(lien(p.page, p.univers))}">
          <img src="${resolveSrc(p.image, basePath)}"${attributsTaillesHtml(p.image, basePath, "(max-width: 860px) 100vw, 33vw")} alt="${escapeHtml(p.alt || "")}" loading="lazy" decoding="async" style="object-position:${escapeHtml(p.position || "50% 50%")}" />
          <span class="tp-tuile-voile"></span>
          <span class="tp-tuile-texte">
            <span class="tp-tuile-nom">${escapeHtml(p.nom)}</span>
            <span class="tp-tuile-pourqui">${escapeHtml(p.pourqui || "")}</span>
            <span class="tp-tuile-prix">${escapeHtml(prixDe(p))}</span>
            <span class="tp-tuile-lien">${p.devis_seulement ? "Découvrir" : "Voir les formules"} ${TP_FLECHE}</span>
          </span>
        </a>`).join("")}
      </section>
      <section class="container tl-inclus-bande">
        ${(tarifs.inclus || []).map((x) => `<span>${TP_COCHE}${escapeHtml(x)}</span>`).join("")}
      </section>
      ${appelHtml(null, basePath, c, u === "commerces" ? "images/commerces/salon-vue-ensemble.jpg" : "images/mariages/sortie-confettis.jpg")}`);
    noeud.querySelectorAll("[data-tp-univers]").forEach((b) =>
      b.addEventListener("click", () => {
        const barre = document.querySelector(`#univers-barre [data-univers="${b.dataset.tpUnivers}"]`);
        if (barre) barre.click();
        else if (window.Univers) window.Univers.definir(b.dataset.tpUnivers);
      })
    );
    return noeud;
  }

  async function tarifsProjet(data, basePath) {
    const [tarifs, c] = await Promise.all([fetchJson(basePath, "content/tarifs.json"), infos(basePath)]);
    const projets = tarifs.projets || [];
    const p = projets.find((x) => x.id === data.projet) || projets[0];
    if (!p) return null;
    if (window.Univers && universCourant() !== p.univers) {
      window.Univers.definir(p.univers);
      document.querySelectorAll("#univers-barre [data-univers]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.univers === p.univers)));
    }
    const contact = (titre) => `${resolveHref("contact.html", basePath)}?formule=${encodeURIComponent(titre)}&pour=${p.univers}`;
    const options = [...(p.options || []).filter((o) => o && o.nom), tarifs.deplacement].filter(Boolean);
    const faq = ((tarifs.faq || {})[p.univers] || []).filter((q) => q && q.question);
    const autres = projets.filter((x) => x.univers === p.univers && x !== p);
    const inclus = (tarifs.inclus || []).filter(Boolean);
    const galerie = (p.galerie || []).filter(Boolean);
    const formules = p.formules || [];
    const carte = (f) => {
      const devis = estDevis(f);
      return `
        <article class="tp-carte${f.phare ? " est-phare" : ""}${devis ? " est-devis" : ""}">
          ${f.phare ? `<p class="tp-badge">${p.devis_seulement ? "Le plus demandé" : "Le plus choisi"}</p>` : ""}
          <h3>${escapeHtml(f.nom)}</h3>
          ${f.duree ? `<p class="tp-duree">${escapeHtml(f.duree)}</p>` : ""}
          <p class="tp-prix">${devis ? `<strong class="tl-devis">Sur devis</strong><small>gratuit, sous 48 h</small>` : `<strong>${escapeHtml(f.prix)}</strong>${f.detail_prix ? `<small>${escapeHtml(f.detail_prix)}</small>` : ""}`}</p>
          <ul>${(f.inclus || []).filter(Boolean).map((x) => `<li>${TP_COCHE}<span>${escapeHtml(x)}</span></li>`).join("")}</ul>
          <a class="btn ${f.phare ? "btn-primary" : "btn-contour"}" href="${escapeHtml(contact(f.nom))}">${devis ? (p.devis_seulement ? "Demander ma maquette" : "Demander un devis") : "Réserver"}</a>
        </article>`;
    };
    const noeud = el("div", { class: "tarifs-page tl" }, `
      <section class="tl-hero">
        <img src="${resolveSrc(p.hero || p.image, basePath)}"${attributsTaillesHtml(p.hero || p.image, basePath, "100vw")} alt="${escapeHtml(p.hero ? "" : p.alt || "")}" fetchpriority="high" decoding="async" style="object-position:${escapeHtml(p.hero ? "50% 50%" : p.position || "50% 50%")}" />
        <div class="tl-hero-voile"></div>
        <a class="tl-retour" href="${lienTarifs(p.univers)}">← Tous les tarifs</a>
        <div class="container tl-hero-texte">
          <p class="tp-eyebrow">Tarifs · ${p.univers === "commerces" ? "Commerce" : "Particulier"}</p>
          <h1>${escapeHtml(p.nom)}</h1>
          ${p.promesse ? `<p class="tl-promesse">${escapeHtml(p.promesse)}</p>` : ""}
          <div class="tl-boutons">
            <a class="btn tl-btn-clair" href="#formules">${p.devis_seulement ? "Voir les possibilités" : "Voir les formules"}</a>
            <a class="btn tl-btn-contour" href="${escapeHtml(contact(p.devis_seulement ? "Site web (devis)" : p.nom))}">${p.devis_seulement ? "Ma maquette offerte" : "Me contacter"}</a>
          </div>
        </div>
      </section>

      <section class="container tp-formules" id="formules" aria-labelledby="tl-f-t">
        <div class="tl-titre-section">
          <p class="tp-eyebrow">${p.devis_seulement ? "Sur mesure" : "Les formules"}</p>
          <h2 id="tl-f-t">${p.devis_seulement ? "Un site pensé <em>pour votre commerce</em>" : `Choisissez <em>votre formule</em>`}</h2>
          ${p.devis_seulement ? `<p class="tp-chapo">Chaque commerce est différent : votre site aussi. Je commence par une maquette offerte, puis je vous propose un devis adapté à ce dont vous avez vraiment besoin.</p>` : ""}
        </div>
        <div class="tp-grille tp-n${formules.length}">${formules.map(carte).join("")}</div>
        ${inclus.length && !p.devis_seulement ? `<p class="tp-inclus">Toujours inclus : ${inclus.map((x) => `<span>${escapeHtml(x)}</span>`).join("")}</p>` : ""}
      </section>

      ${galerie.length ? `<section class="container tl-galerie tl-g${galerie.length}" aria-label="Quelques images">
        ${galerie.map((g) => `<figure>${img(g, basePath, "(max-width: 860px) 50vw, 25vw")}</figure>`).join("")}
        <a class="tl-galerie-lien" href="${resolveHref("travail.html", basePath)}?pour=${p.univers}">${p.devis_seulement ? "Voir mes photos de commerces" : "Voir plus de photos"} ${TP_FLECHE}</a>
      </section>` : ""}

      ${(p.facteurs || []).length ? `<section class="container tl-facteurs" aria-labelledby="tl-fa-t">
        <div><p class="tp-eyebrow">Votre devis</p><h2 id="tl-fa-t">Ce qui fait <em>varier le prix</em></h2>
        <p class="tp-chapo">Je ne vous vends que ce qui vous sert. Le prix est fixé avec vous, avant de commencer.</p></div>
        <ul>${p.facteurs.map((x) => `<li>${TP_COCHE}<span>${escapeHtml(x)}</span></li>`).join("")}</ul>
      </section>` : ""}

      ${etapesHtml(p)}

      ${options.length && !p.devis_seulement ? `<section class="container tp-options" aria-labelledby="tp-opt-t">
        <h2 id="tp-opt-t">Options</h2>
        <ul>${options.map((o) => `<li><span>${escapeHtml(o.nom)}</span><b>${escapeHtml(o.prix)}${o.detail ? `<small>${escapeHtml(o.detail)}</small>` : ""}</b></li>`).join("")}</ul>
        ${p.note ? `<p class="tp-note">${escapeHtml(p.note)}</p>` : ""}
      </section>` : ""}

      ${faq.length ? `<section class="container tp-faq" aria-labelledby="tp-faq-t">
        <h2 id="tp-faq-t">Vos questions</h2>
        ${faq.map((q) => `<details><summary>${escapeHtml(q.question)}</summary><p>${escapeHtml(q.answer)}</p></details>`).join("")}
      </section>` : ""}

      ${appelHtml(p, basePath, c, p.appel || galerie[0] || p.image)}

      ${autres.length ? `<section class="container tp-autres" aria-label="Autres tarifs">
        <p class="tp-eyebrow">Voir aussi</p>
        <div>${autres.map((x) => `<a href="${escapeHtml(lien(x.page, x.univers))}"><span>${escapeHtml(x.nom)}</span><small>${escapeHtml(prixDe(x))}</small>${TP_FLECHE}</a>`).join("")}</div>
      </section>` : ""}
      ${tarifs.mention_tva ? `<p class="container tl-tva">${escapeHtml(tarifs.mention_tva)}</p>` : ""}`);
    noeud.querySelectorAll('a[href="#formules"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        document.getElementById("formules").scrollIntoView({ behavior: "smooth" });
      })
    );
    return noeud;
  }

  SECTION_BUILDERS.tarifs_projets = tarifsProjets;
  SECTION_BUILDERS.tarifs_projet = tarifsProjet;
})();
