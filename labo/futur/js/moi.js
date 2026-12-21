/* QUI SUIS-JE */
(function () {
  "use strict";
  const F = window.F, { $ } = F;
  async function page() {
    const d = await F.lire("pages/moi.json"), u = F.univers(), s = (t) => d.sections.find((x) => x.type === t && (!x.tab || x.tab === u)).data, a = s("presentation"), b = s("texte_duo"), c = s("cta");
    $("#moi-page").innerHTML = `<header class="m-tete grille"><h1 class="t-xl point">${F.t(a.title)}</h1><figure class="rideau">${F.image(a.image, a.alt, { position: "50% 30%", sizes: "(max-width: 899px) 100vw, 40vw", eager: true })}</figure><div class="texte"><p class="grand monte">${F.t(a.text)}</p><p class="corps monte" style="--retard:.2s">${F.t(a.text_suite)}</p></div></header>
      <section class="facon grille"><figure class="rideau g">${F.image(b.photos[0].image, b.photos[0].alt, { position: b.photos[0].position || "", sizes: "(max-width: 899px) 75vw, 56vw" })}</figure><div class="d"><h2 class="t-l point">${F.t(b.title)}</h2><p class="corps monte">${F.t(b.text)}</p><p class="corps monte">${F.t(b.text_suite)}</p><a class="lien" href="travail.html"><span>${F.t(b.button_label)}</span>${F.fleche}</a></div><figure class="rideau p">${F.image(b.photos[1].image, b.photos[1].alt, { position: b.photos[1].position || "", sizes: "(max-width: 899px) 66vw, 32vw" })}</figure></section>
      <div id="essai"></div>
      <section class="fin-page grille"><h2 class="t-l point">${F.t(c.title)}</h2><div class="monte">${F.cta(c.button_label, "contact.html")}</div></section>`;
    $("#essai").replaceChildren(F.essai()); F.magnetique($(".fin-page .cta")); F.reveler(); F.tons?.();
  }
  (async () => { F.charpente(); await page(); F.surUnivers(page); await F.pied(); })();
})();
