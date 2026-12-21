/* PAGES DE TEXTE (mentions légales, confidentialité) — contenu : content/pages/<page>.json (admin). */
(function () {
  "use strict";
  const F = window.F, { $ } = F;
  async function page() {
    const d = await F.lire(`pages/${document.body.dataset.texte}.json`);
    // une adresse e-mail ou un site écrits dans le texte deviennent des liens
    const lier = (t) => F.t(t).replace(/([\w.+-]+@[\w-]+\.[\w.-]*\w)/g, '<a href="mailto:$1">$1</a>').replace(/(^|[\s(])(www\.[\w.-]+\.\w{2,})/g, '$1<a href="https://$2" target="_blank" rel="noopener">$2</a>');
    $("#texte-page").innerHTML = `<header class="debut-page grille"><h1 class="t-l point">${F.t(d.titre)}</h1><p class="corps monte" style="grid-column:1/-1">${F.t(d.texte)}</p></header>
      <div class="ecrit">${d.blocs.map((b) => (b.type === "titre" ? `<h2 class="t-m">${F.t(b.texte)}</h2>` : b.type === "liste" ? `<ul>${b.lignes.map((l) => `<li>${lier(l)}</li>`).join("")}</ul>` : `<p>${lier(b.texte)}</p>`)).join("")}</div>`;
    F.reveler();
  }
  (async () => { F.charpente(); await page(); F.surUnivers(page); await F.pied(); })();
})();
