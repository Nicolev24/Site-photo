/* L'accueil : met les textes et les photos en place, selon Particulier / Commerce. */
(function () {
  "use strict";
  const F = window.F, { $, $$ } = F;

  // Photos choisies pour l'accueil (légende : ce qu'on voit, et le type de séance)
  const OEUVRES = {
    particuliers: [
      ["images/mariages/selfie-temoins.jpg", "Le marié prend un selfie avec ses témoins, en noir et blanc", "Les témoins", "Mariage", "3 / 2"],
      ["images/mariages/maries-colonnes.jpg", "Les mariés main dans la main sous des colonnes de pierre", "Sous les colonnes", "Mariage", "4 / 5", "50% 30%"],
      ["labo:saut|800|1400", "Une jeune femme saute sous un arbre doré, à contre-jour", "Le saut", "Séance photo", "2 / 3"],
      ["images/mariages/baiser-pont-chateau.jpg", "Les mariés s'embrassent sur le pont d'un château", "Le pont du château", "Mariage", "4 / 5"],
      ["images/portfolio/portraits/img4.jpg", "Portrait d'un homme en manteau, dans l'ombre", "Dans l'ombre", "Portrait", "2 / 3"],
      ["images/mariages/gateau-lumiere.jpg", "Les mariés derrière leur pièce montée, dans un faisceau de lumière", "La pièce montée", "Mariage", "3 / 2"],
    ],
    commerces: [
      ["labo:casques|800|1600", "Casques de chantier et livres posés sur une table", "Journée sécurité", "Entreprise", "3 / 2"],
      ["images/commerces/barbier-portrait-miroir.jpg", "Portrait du barbier dans son salon, reflété dans le miroir", "Le patron", "Salon de barbier", "4 / 5", "50% 22%"],
      ["images/commerces/rasage-coupe-chou.jpg", "Rasage au coupe-chou, en gros plan", "Le geste", "Salon de barbier", "2 / 3"],
      ["images/portfolio/entreprises/img3.jpg", "Manutention d'un bloc de béton dans un entrepôt", "La manutention", "Entreprise", "3 / 2"],
      ["images/commerces/salon-decor-vinyle.jpg", "Un vinyle d'Aznavour et une platine", "Le détail", "Salon de barbier", "2 / 3"],
      ["labo:casque|800|1300", "Un casque blanc net au premier plan, l'équipe floue derrière", "La réunion", "Entreprise", "4 / 5", "50% 78%"],
    ],
  };

  $$(".fl").forEach((e) => (e.outerHTML = F.fleche)); $$(".cta-f:empty").forEach((e) => (e.innerHTML = F.fleche + F.fleche));

  function oeuvres() {
    const z = $("#oeuvres");
    z.innerHTML = OEUVRES[F.univers()].map(([src, alt, t, type, r, pos], i) => `<a class="oeuvre" href="travail.html" style="--r:${r}"><figure><div class="rideau">${F.image(src, alt, { position: pos || "", sizes: "(max-width: 899px) 92vw, 62vw" })}</div><figcaption><span>${F.t(t)}</span><span>${F.t(type)}</span></figcaption></figure></a>`).join("");
    // :nth-of-type compte les liens : ils sont seuls dans leur boîte
    F.reveler(z);
  }

  async function projets() {
    const d = await F.lire("tarifs.json"), z = $("#projets");
    z.innerHTML = d.projets.filter((p) => p.univers === F.univers()).map((p) => {
      const prix = p.formules.length ? `<ul class="prix">${p.formules.map((f) => `<li><b>${F.t(f.nom)}</b><small>${F.t(f.duree)}</small><em>${F.t(f.prix)}</em></li>`).join("")}</ul>` : `<ul class="prix">${p.recevez.slice(0, 3).map((r) => `<li><b>${F.t(r.titre)}</b><small>${F.t(r.texte)}</small></li>`).join("")}</ul>`;
      const img = p.id === "mariage" ? "images/mariages/bouquet-chateau.jpg" : p.id === "seance" ? "labo:feuille-petit|800" : p.id === "site" ? "images/commerces/outils-miroir.jpg" : p.image;
      return `<article class="projet grille"><div class="projet-texte"><h3 class="t-l point">${F.t(p.nom)}</h3><p class="corps monte">${F.t(p.promesse)}</p><div class="monte">${prix}</div>${F.cta(p.devis_seulement ? "Recevoir ma maquette offerte" : "Voir le détail", `formule.html?projet=${p.id}`, "clair")}</div>
        <a class="rideau" href="formule.html?projet=${p.id}" tabindex="-1" aria-hidden="true" data-projet="${p.id}">${F.image(img, "", { position: p.id === "evenement" ? "50% 60%" : p.id === "mariage" ? "50% 60%" : p.position, sizes: "(max-width: 899px) 100vw, 42vw" })}</a></article>`;
    }).join("");
    F.reveler(z); $$(".cta", z).forEach(F.magnetique);
  }

  async function textes() {
    const d = await F.lire("accueil.json"), t = d.textes[F.univers()];
    $("#phrase").innerHTML = F.t(t["0"]);
    $("#fin-note").innerHTML = F.t(d.fin.note);
    return { d, t };
  }

  (async () => {
    F.charpente({ surPhoto: true });
    F.ongletsUnivers($("#univers-haut")); F.ongletsUnivers($("#univers-formules"));
    const { d } = await textes();
    $("#moi-titre").textContent = F.fr(d.moi.titre); $("#moi-texte").textContent = F.fr(d.moi.texte); $("#fin-titre").textContent = F.fr(d.fin.titre);
    $("#moi-photo").innerHTML = F.image("images/nicolas-leveugle-portrait.jpg", "Nicolas Leveugle, photographe à Ath", { position: "50% 30%", sizes: "(max-width: 899px) 58vw, 24vw" });
    F.ouverture($(".ouverture")); $$(".ouverture .cta, #fin-cta").forEach(F.magnetique);
    oeuvres(); await projets(); await F.scenes($("#temps")); F.fin($("#fin")); await F.pied();
    $$(".point, .defile, .monte, .rideau").length && F.reveler(document);
    F.etiquette($("#travail"), ".oeuvre .rideau", "Voir"); F.etiquette($("#formules"), ".projet > .rideau", "Voir le détail");
    F.surUnivers(async () => {
      // tout change au-dessus et en dessous : la section qu'on regarde, elle, ne bouge pas
      const ici = $$("main > section").find((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.3; }), y = ici?.getBoundingClientRect().top;
      const caler = () => { const d = ici ? ici.getBoundingClientRect().top - y : 0; if (Math.abs(d) > 1) scrollBy({ top: d, behavior: "instant" }); };
      await textes(); oeuvres(); caler(); await projets(); caler(); await F.scenes($("#temps")); caler();
    });
    // la photo cliquée devient l'ouverture de la page suivante
    document.addEventListener("click", (e) => { const a = e.target.closest(".projet a"); if (!a) return; const p = $(".rideau", a.closest(".projet")); if (p) p.style.viewTransitionName = "photo"; });
  })();
})();
