/* L'ACCUEIL — donner envie, puis orienter. Aucun prix, aucun détail ici : chaque info a sa page. */
(function () {
  "use strict";
  const F = window.F, { $, $$ } = F;

  // Trois photos, pas plus (le reste est présenté sur « Mon travail »)
  const TRIO = {
    particuliers: [
      ["labo:saut|800|1400", "Une jeune femme saute sous un arbre doré, à contre-jour", "50% 46%"],
      ["images/mariages/maries-colonnes.jpg", "Les mariés main dans la main sous des colonnes de pierre", "50% 30%"],
      ["images/mariages/sortie-confettis.jpg", "Les mariés, bras levés, acclamés par leurs invités", "50% 62%"],
    ],
    commerces: [
      ["images/commerces/coupe-ciseaux.jpg", "Coupe aux ciseaux, en gros plan", "50% 50%"],
      ["images/commerces/barbier-sourire-client.jpg", "Le barbier sourit en taillant la barbe d'un client", "50% 62%"],
      ["labo:casque|800|1300", "Un casque blanc net au premier plan, l'équipe floue derrière", "50% 82%"],
    ],
  };
  // La phrase : on touche ce qu'on prépare
  const PROJETS = {
    particuliers: { debut: "Vous préparez", mots: [["mariage", "un mariage", "images/mariages/bouquet-chateau.jpg", "50% 72%"], ["seance", "une séance photo", "labo:saut|800", "50% 44%"], ["evenement", "un événement", "images/mariages/bouquets-leves.jpg", "50% 34%"]], autre: ["commerces", "Vous êtes un commerce ?"] },
    commerces: { debut: "Il vous faut", mots: [["photos-commerce", "des photos", "images/commerces/salon-vue-ensemble.jpg", "36% 40%"], ["site", "un site web", "images/commerces/outils-miroir.jpg", "50% 45%"]], autre: ["particuliers", "Vous êtes un particulier ?"] },
  };

  $$(".fl").forEach((e) => (e.outerHTML = F.fleche)); $$(".cta-f:empty").forEach((e) => (e.innerHTML = F.fleche + F.fleche));

  function trio() {
    $("#trio").innerHTML = TRIO[F.univers()].map(([src, alt, pos], i) => `<a href="travail.html" tabindex="${i === 1 ? 0 : -1}">${F.image(src, alt, { position: pos, sizes: i === 1 ? "(max-width: 899px) 94vw, 40vw" : "(max-width: 899px) 47vw, 31vw" })}</a>`).join("");
    F.reveler($("#travail"));
  }
  function phrase() {
    const p = PROJETS[F.univers()], n = p.mots.length;
    $("#phrase-projet").innerHTML = F.t(p.debut) + " " + p.mots.map(([id, mot, src, pos], i) => `<span class="colle"><a class="mot-photo" href="formule.html?projet=${id}"><i>${F.image(src, "", { position: pos, sizes: "180px" })}</i>${F.t(mot)}</a>${i === n - 1 ? "&nbsp;?" : i < n - 2 ? "," : ""}</span>${i === n - 2 ? " ou" : ""}`).join(" ");
    $("#autre").textContent = F.fr(p.autre[1]);
  }
  async function textes() {
    const d = await F.lire("accueil.json"); $("#phrase").innerHTML = F.t(d.textes[F.univers()]["0"]); $("#fin-note").innerHTML = F.t(d.fin.note); return d;
  }

  (async () => {
    F.charpente({ surPhoto: true }); F.ongletsUnivers($("#univers-haut"));
    const d = await textes(); $("#fin-titre").textContent = F.fr(d.fin.titre);
    $(".portrait-rond").innerHTML = F.image("images/nicolas-leveugle-portrait.jpg", "", { position: "50% 18%", sizes: "200px" });
    F.ouverture($(".ouverture")); $$(".ouverture .cta, #fin-cta").forEach(F.magnetique);
    trio(); phrase(); await F.declic($("#scene")); F.fin($("#fin")); await F.pied(); F.reveler();
    F.etiquette($("#trio"), "a", "Voir mon travail");
    $("#autre").addEventListener("click", () => F.choisirUnivers(PROJETS[F.univers()].autre[0]));
    F.surUnivers(async () => {
      // tout change autour, mais la section qu'on regarde ne bouge pas
      const ici = $$("main > section").find((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.3; }), y = ici?.getBoundingClientRect().top;
      const caler = () => { const k = ici ? ici.getBoundingClientRect().top - y : 0; if (Math.abs(k) > 1) scrollBy({ top: k, behavior: "instant" }); };
      if (!F.calme) $("#phrase-projet").animate([{ opacity: 0, filter: "blur(14px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 620, easing: "cubic-bezier(.16,1,.3,1)" });
      trio(); phrase(); caler(); await textes(); await F.declic($("#scene")); caler();
    });
    // la petite photo du mot touché devient la grande photo de la page suivante
    document.addEventListener("click", (e) => { const m = e.target.closest(".mot-photo"); if (m) $("i", m).style.viewTransitionName = "photo"; });
  })();
})();
