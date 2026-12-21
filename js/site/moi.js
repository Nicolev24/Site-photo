/* QUI SUIS-JE — contenu : content/pages/moi.json (admin). Le déclencheur à essayer est dans essai.js. */
(function () {
  "use strict";
  const F = window.F, { $ } = F;
  async function page() {
    const d = await F.lire("pages/moi.json"), a = d[F.univers()], b = a.facon;
    $("#moi-page").innerHTML = `<header class="m-tete grille"><h1 class="t-xl point">${F.t(a.titre)}</h1><figure class="rideau">${F.image(a.photo.image, a.photo.alt, { position: a.photo.position, sizes: "(max-width: 899px) 100vw, 40vw", eager: true })}</figure><div class="texte"><p class="grand monte">${F.t(a.texte)}</p><p class="corps monte" style="--retard:.2s">${F.t(a.suite)}</p></div></header>
      <section class="facon grille"><figure class="rideau g">${F.image(b.grande.image, b.grande.alt, { position: b.grande.position, sizes: "(max-width: 899px) 75vw, 56vw" })}</figure><div class="d"><h2 class="t-l point">${F.t(b.titre)}</h2><p class="corps monte">${F.t(b.texte)}</p><p class="corps monte">${F.t(b.suite)}</p><a class="lien" href="${F.lien("travail")}"><span>${F.t(b.lien)}</span>${F.fleche}</a></div><figure class="rideau p">${F.image(b.petite.image, b.petite.alt, { position: b.petite.position, sizes: "(max-width: 899px) 66vw, 32vw" })}</figure></section>
      <div id="essai"></div>
      <section class="fin-page grille"><h2 class="t-l point">${F.t(d.fin.titre)}</h2><div class="monte">${F.cta(d.fin.bouton, F.lien("contact"))}</div></section>`;
    $("#essai").replaceChildren(F.essai()); F.magnetique($(".fin-page .cta")); F.reveler(); F.tons?.();
  }
  (async () => { F.charpente(); await page(); F.surUnivers(page); await F.pied(); })();
})();
