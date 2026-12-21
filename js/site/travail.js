/* ============================================================
   MON TRAVAIL — une présentation, pas une galerie.
   Quelques chapitres par univers, deux photos et un texte chacun.
   Particulier et Commerce sont séparés : on ne voit que ce qui
   nous concerne. Contenu : content/pages/travail.json (admin).
   ============================================================ */
(function () {
  "use strict";
  const F = window.F, { $ } = F, PAGES = { mariage: "tarifs-mariage", seance: "tarifs-seance-photo", evenement: "tarifs-evenement", "photos-commerce": "tarifs-photos-commerce", site: "tarifs-site-web" };

  const photo = (p, classe, sizes, eager) => (p?.image ? `<figure class="${classe}"><div>${F.image(p.image, p.alt, { position: p.position, sizes, eager })}</div></figure>` : "");
  const titrer = (e, t) => { e.innerHTML = F.t(t); delete e.dataset.decoupe; e.classList.remove("net"); };
  async function page() {
    const d = await F.lire("pages/travail.json"), q = d[F.univers()];
    titrer($("#titre"), q.titre); $("#intro").innerHTML = F.t(q.texte); titrer($("#fin-titre"), d.fin.titre);
    $("#chapitres").innerHTML = q.chapitres.map((c, i) => `<section class="chapitre grille"><div class="images">${photo(c.grande, "grande", "(max-width: 899px) 94vw, 44vw", !i)}${photo(c.petite, "petite", "(max-width: 899px) 52vw, 21vw")}</div>
      <div class="texte"><p class="num monte">${F.t(c.sujet)}</p><h2 class="t-l point">${F.t(c.titre)}</h2><p class="corps monte">${F.t(c.texte)}</p>${c.projet && c.lien ? `<a class="lien monte" href="${F.lien(PAGES[c.projet])}"><span>${F.t(c.lien)}</span>${F.fleche}</a>` : ""}</div></section>`).join("");
    const c = await F.lire("contact.json");
    $("#suite").innerHTML = `${F.cta(d.fin.bouton, F.lien("services"))}<a class="lien" href="${F.h(c.instagram_url)}" target="_blank" rel="noopener"><span>${F.t(d.fin.instagram)}</span>${F.fleche}</a>`; F.magnetique($("#suite .cta"));
    F.reveler();
  }
  (async () => { F.charpente(); F.ongletsUnivers($("#univers")); await page(); F.surUnivers(page); await F.pied(); })();
})();
