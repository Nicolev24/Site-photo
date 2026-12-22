/* L'ACCUEIL — donner envie, puis orienter. Aucun prix, aucun détail ici : chaque info a sa page.
   Tout ce qui s'affiche vient de content/accueil.json (modifiable dans l'admin). */
(function () {
  "use strict";
  const F = window.F, { $, $$ } = F, PAGES = { mariage: "tarifs-mariage", seance: "tarifs-seance-photo", evenement: "tarifs-evenement", "photos-commerce": "tarifs-photos-commerce", site: "tarifs-site-web" };
  let d;

  $$(".fl").forEach((e) => (e.outerHTML = F.fleche)); $$(".cta-f:empty").forEach((e) => (e.innerHTML = F.fleche + F.fleche));

  function textes() {
    const u = F.univers();
    $("#sur").innerHTML = F.t(d.ouverture.sur); $("#phrase").innerHTML = F.t(d.ouverture[u]); $("#lien-travail").innerHTML = F.t(d.travail.lien);
    $("#fin-cta .cta-t i").textContent = F.fr(d.fin.bouton); $("#fin-note").innerHTML = F.t(d.fin.note);
    // les titres se découpent en mots : on ne les refait que s'ils ont changé
    [["#titre", d.ouverture.titre], ["#t-travail", d.travail.titre], ["#fin-titre", d.fin.titre]].forEach(([s, t]) => { const e = $(s), v = F.fr(t); if (e.dataset.vu === v) return; e.dataset.vu = v; if (e.textContent.replace(/\s+/g, " ").trim() !== v.replace(/\s+/g, " ")) { const net = e.classList.contains("net"); e.textContent = v; if (e.dataset.decoupe) { delete e.dataset.decoupe; F.decouper(e); if (net) requestAnimationFrame(() => e.classList.add("net")); } } });
  }
  function trio() {
    $("#trio").innerHTML = d.travail[F.univers()].slice(0, 3).map((p, i) => `<a href="${F.lien("travail")}" tabindex="${i === 1 ? 0 : -1}" aria-label="${F.h(`Mon travail${p.alt ? ` : ${p.alt}` : ""}`)}">${F.image(p.image, p.alt, { position: p.position, sizes: i === 1 ? "(max-width: 899px) 94vw, 40vw" : "(max-width: 899px) 47vw, 31vw" })}</a>`).join("");
    F.reveler($("#travail"));
  }
  // La phrase : on touche ce qu'on prépare
  function phrase() {
    const p = d.choix[F.univers()], n = p.mots.length;
    $("#phrase-projet").innerHTML = F.t(p.debut) + " " + p.mots.map((m, i) => `<span class="colle"><a class="mot-photo" href="${F.lien(PAGES[m.projet])}"><i>${F.image(m.image, "", { position: m.position, sizes: "180px" })}</i>${F.t(m.mot)}</a>${i === n - 1 ? "&nbsp;?" : i < n - 2 ? "," : ""}</span>${i === n - 2 ? " ou" : ""}`).join(" ");
    $("#autre").textContent = F.fr(p.autre);
  }

  (async () => {
    F.charpente({ surPhoto: true }); F.ongletsUnivers($("#univers-haut"));
    d = await F.lire("accueil.json"); textes();
    $(".portrait-rond").innerHTML = F.image("images/nicolas-leveugle-portrait.jpg", "", { position: "50% 18%", sizes: "200px" });
    F.ouverture($(".ouverture")); $$(".ouverture .cta, #fin-cta").forEach(F.magnetique);
    trio(); phrase(); await F.declic($("#scene")); F.fin($("#fin")); await F.pied(); F.reveler();
    F.etiquette($("#trio"), "a", "Voir mon travail");
    $("#autre").addEventListener("click", () => F.choisirUnivers(F.univers() === "commerces" ? "particuliers" : "commerces"));
    F.surUnivers(async () => {
      // tout change autour, mais la section qu'on regarde ne bouge pas
      const ici = $$("main > section").find((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.3; }), y = ici?.getBoundingClientRect().top;
      const caler = () => { const k = ici ? ici.getBoundingClientRect().top - y : 0; if (Math.abs(k) > 1) scrollBy({ top: k, behavior: "instant" }); };
      d = await F.lire("accueil.json");
      if (!F.calme && !F.apercu) $("#phrase-projet").animate([{ opacity: 0, filter: "blur(14px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 620, easing: "cubic-bezier(.16,1,.3,1)" });
      trio(); phrase(); textes(); caler(); await F.declic($("#scene")); caler();
    });
    // la petite photo du mot touché devient la grande photo de la page suivante
    document.addEventListener("click", (e) => { const m = e.target.closest(".mot-photo"); if (m) $("i", m).style.viewTransitionName = "photo"; });
  })();
})();
