/* TARIFS — un projet par ligne. À la souris, le mot zoome et une photo suit, penchée par la vitesse. */
(function () {
  "use strict";
  const F = window.F, { $, $$ } = F;
  const IMG = { mariage: ["images/mariages/bouquet-chateau.jpg", "50% 62%"], seance: ["labo:feuille-petit|800", "50% 40%"], evenement: ["images/mariages/sortie-confettis.jpg", "50% 62%"], "photos-commerce": ["images/commerces/barbier-portrait-miroir.jpg", "50% 25%"], site: ["images/commerces/outils-miroir.jpg", "50% 50%"] };
  let apercu;
  async function lignes() {
    const d = await F.lire("tarifs.json"), u = F.univers(), P = d.projets.filter((p) => p.univers === u);
    $("#lignes").innerHTML = P.map((p) => { const f = p.formules.find((x) => !x.devis), [src, pos] = IMG[p.id]; return `<a class="ligne" href="formule.html?projet=${p.id}" data-id="${p.id}"><div class="rideau">${F.image(src, "", { position: pos, sizes: "100vw" })}</div><h2>${F.t(p.nom.replace("Photos de votre commerce", "Vos photos"))}</h2><span class="des">${F.t(f ? "dès " + f.prix : "maquette offerte")}</span><p class="pour">${F.t(p.pourqui)}</p></a>`; }).join("");
    $("#inclus").innerHTML = `Toujours compris : <span class="leger">${F.t(d.inclus.join(", ").replace(/, ([^,]*)$/, " et $1"))}. Le déplacement est gratuit jusqu’à 15 km d’Ath, puis compté 0,40 € par km, aller-retour.</span>`; delete $("#inclus").dataset.decoupe;
    $("#faq").innerHTML = d.faq[u].map((q) => `<details class="qr" name="faq"><summary>${F.t(q.question)}<i aria-hidden="true"></i></summary><p>${F.t(q.answer)}</p></details>`).join("");
    $("#mention").textContent = F.fr(d.mention_tva); if (apercu) apercu.innerHTML = P.map((p) => F.image(IMG[p.id][0], "", { position: IMG[p.id][1], sizes: "24vw", eager: true })).join("");
    F.reveler();
  }
  function suivre() {
    if (!F.souris || F.calme) return; const z = $("#lignes"); apercu = document.createElement("div"); apercu.className = "apercu"; apercu.setAttribute("aria-hidden", "true"); document.body.append(apercu); let vue = false, inc = 0;
    const pose = () => (apercu.style.transform = `translate3d(${x.x - apercu.offsetWidth / 2}px, ${y.x - apercu.offsetHeight / 2}px, 0) rotate(${inc}deg)`), x = new F.Ressort((p, v) => { inc = F.borne(v * 0.013, -16, 16); pose(); }, { raideur: 95, frein: 15, precision: 0.05 }), y = new F.Ressort(pose, { raideur: 95, frein: 15, precision: 0.05 });
    z.addEventListener("pointermove", (e) => { const l = e.target.closest(".ligne"); if (!l) return; if (!vue) { vue = true; x.poser(e.clientX + 60); y.poser(e.clientY); apercu.classList.add("vue"); } x.vers(e.clientX + 60); y.vers(e.clientY); const i = $$(".ligne", z).indexOf(l); $$("img", apercu).forEach((m, k) => m.classList.toggle("la", k === i)); }, { passive: true });
    const partir = () => { vue = false; apercu.classList.remove("vue"); }; z.addEventListener("pointerleave", partir); addEventListener("scroll", partir, { passive: true });
  }
  (async () => {
    F.charpente(); F.ongletsUnivers($("#univers")); suivre(); await lignes(); F.surUnivers(lignes); await F.pied();
    document.addEventListener("click", (e) => { const a = e.target.closest(".ligne"); if (a) { const r = $(".rideau", a); if (F.tel()) r.style.viewTransitionName = "photo"; else if (apercu) apercu.style.viewTransitionName = "photo"; } });
    if (location.hash) $(location.hash)?.scrollIntoView();
  })();
})();
