/* UN PROJET — tout le détail est ici, et seulement ici : le prix (la barre s'étire sur la journée), puis avant, pendant, après.
   La page dit quel projet montrer : <body data-projet="mariage">. Contenu : content/tarifs.json (admin). */
(function () {
  "use strict";
  const F = window.F, { $, $$ } = F, petit = (t) => String(t || "").replace(/^./, (x) => x.toLowerCase());
  const heures = (t) => { const m = String(t).match(/(\d+) h ?(\d+)?/); return m ? +m[1] + (m[2] ? +m[2] / 60 : 0) : 0; };
  let choisie, guet, montree = -1;

  function montant(el, prix) {
    const n = prix.match(/^(\d+)\s*€$/); if (!n) { el.className = "montant texte"; el.innerHTML = `<span>${F.t(prix)}</span>`; el._n = null; el.removeAttribute("aria-label"); return; }
    const c = [...n[1]]; if (el._n !== c.length) { el.className = "montant"; el.innerHTML = c.map(() => `<span class="c"><span>${[...Array(10).keys()].map((i) => `<i>${i}</i>`).join("")}</span></span>`).join("") + '<span style="margin-left:.14em">€</span>'; el._n = c.length; el.offsetWidth; }
    el.setAttribute("aria-label", `${n[1]} euros`); $$(".c > span", el).forEach((s, i) => { s.style.transitionDelay = i * 55 + "ms"; s.style.transform = `translateY(${-c[i] * 1.2}em)`; });
  }
  const fiches = (titre, liste) => `<section class="recevez grille"><h2 class="t-l point">${F.t(titre)}</h2><ul>${liste.map((r) => `<li><p class="t-m">${F.t(r.titre)}</p><p>${F.t(r.texte)}</p></li>`).join("")}</ul></section>`;

  async function page() {
    const d = await F.lire("tarifs.json"), id = document.body.dataset.projet, p = d.projets.find((x) => x.id === id) || d.projets[0], F0 = p.formules, f1 = F0.find((f) => !f.devis);
    const vers = (formule, date) => `${F.lien("contact")}?pour=${p.univers}${date ? `&date=${date}` : ""}&formule=${encodeURIComponent(formule)}`;
    $("#formule").innerHTML = `<header class="f-tete ouverture-courte" data-ton="sombre"><div class="photo">${F.image(p.photo.image, p.photo.alt, { position: p.photo.position, eager: true })}</div><div class="grille"><h1 class="t-xl point">${F.t(p.titre)}</h1><p class="corps monte">${F.t(p.promesse)}</p><p class="des monte">${F.t(f1 ? "dès " + f1.prix : "maquette offerte")}</p></div></header>
      ${F0.length ? `<section class="duree grille" id="duree"><h2 class="t-l point">Ce qu’on fait ensemble</h2><div id="choix"></div><div class="fil">${["avant", "ensemble", "apres"].map((q, k) => `<div class="${q}"><p class="quand">${["Avant", "", "Après"][k]}</p><p class="quoi">${F.t(p.fil?.[q] || "")}</p></div>`).join("")}</div><ul class="compris"></ul><p class="montant" role="text"></p>
        <div class="journee"><div class="rail"><i></i></div><ol></ol><p class="dit" aria-live="polite"></p></div><div class="agir">${F.cta("Réserver cette formule", F.lien("contact"))}</div></section>` : `<section class="duree grille"><h2 class="t-l point" style="grid-column:1/span 9">Un prix fixe, donné avant de commencer.</h2><p class="corps monte" style="grid-column:1/-1;margin-top:-1em">${F.t(`Il dépend de ${["", "une", "deux", "trois", "quatre", "cinq", "six", "sept", "huit"][(p.facteurs || []).length] || "plusieurs"} chose${(p.facteurs || []).length > 1 ? "s" : ""} :`)}</p><ul class="compris" style="grid-column:1/span 7">${(p.facteurs || []).map((x) => `<li>${F.t(x)}</li>`).join("")}</ul><div style="grid-column:1/-1">${F.cta("Recevoir ma maquette offerte", vers("Site web (devis)"))}</div></section>`}
      ${p.pendant ? `<div id="recit"></div>` : `${fiches("Ce que vous recevez", p.recevez)}${(p.exemples || []).length ? fiches("Par exemple", p.exemples) : ""}
      <section class="parcours grille" data-ton="sombre"><h2 class="t-l point">Du premier message au site</h2><ol>${(p.etapes || []).map((e, i) => `<li><p class="num">${i + 1}</p><p class="t-m">${F.t(e.titre)}</p><p>${F.t(e.texte)}</p></li>`).join("")}</ol></section>`}
      <section class="fin-page grille"><h2 class="t-l point">Une question avant de réserver ?</h2><div class="monte">${F.cta("M'écrire", `${F.lien("contact")}?pour=${p.univers}`)}</div></section>
      <p class="petit mention">${F.t([p.note, (p.options || []).filter((o) => o.nom).map((o) => `${o.nom} : ${o.prix}${o.detail ? ` ${o.detail}` : ""}.`).join(" "), p.devis_seulement ? "" : `${d.deplacement.nom} : ${petit(d.deplacement.prix)}, ${d.deplacement.detail}.`, d.mention_tva].filter(Boolean).join(" "))}</p>`;

    guet?.disconnect(); choisie = F0.find((f) => f.phare) || F0[0];
    if (F0.length) {
      const m = $(".montant"), l = $(".compris"), i = $(".journee .rail i"), ol = $(".journee ol"), dit = $(".journee .dit"), ens = $(".fil .ensemble"), cta = $("#duree .cta"), max = Math.max(...F0.map((f) => heures(f.duree)));
      // Mariage : les moments de la journée, et ce que chaque formule couvre. Ailleurs : les heures.
      const moments = (p.moments || []).length && F0.every((f) => f.devis || f.couvre), cases = moments ? p.moments : max ? Array.from({ length: Math.ceil(max) }, (_, k) => `${k + 1} h`) : [], n = cases.length;
      ol.innerHTML = cases.map((c) => `<li>${F.t(c)}</li>`).join(""); ol.parentElement.style.setProperty("--n", n); if (!n) $(".journee").hidden = true; $(".journee").classList.toggle("en-heures", !moments);
      const poser = (k) => {
        const f = (choisie = F0[k]); montree = k; montant(m, f.prix); l.innerHTML = f.inclus.map((x) => `<li>${F.t(x)}</li>`).join(""); if (!F.calme && !F.apercu) l.animate([{ opacity: 0, filter: "blur(9px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" });
        let a, b; if (moments && f.couvre) [a, b] = [f.couvre[0] / n, (f.couvre[1] + 1) / n]; else [a, b] = [0, f.devis ? 1 : heures(f.duree) / n];
        i.style.setProperty("--g", a * 100 + "%"); i.style.setProperty("--d", (1 - b) * 100 + "%"); $$("li", ol).forEach((c, q) => c.classList.toggle("oui", (q + 0.5) / n > a && (q + 0.5) / n < b)); $(".quand", ens).textContent = F.fr(f.devis ? "Ensemble" : `Ensemble, ${petit(f.duree)}`); $(".quoi", ens).textContent = F.fr(f.ensemble || p.promesse); if (!F.calme && !F.apercu) ens.animate([{ opacity: 0, filter: "blur(9px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" });
        dit.textContent = F.fr(`${f.nom} : ${petit(f.duree)}.`);
        cta.href = vers(`${p.titre} : ${f.nom}`); $(".cta-t i", cta).textContent = f.devis ? "Demander un devis" : "Réserver cette formule";
      };
      const k0 = F.apercu && F0[montree] ? montree : Math.max(0, F0.findIndex((f) => f.phare)), o = $("#choix"); F.onglets(o, F0.map((f, k) => ({ v: k, t: f.nom.replace(/^(Formule|Séance|Événement) /, "").replace(/^./, (x) => x.toUpperCase()) })), k0, (v) => poser(+v)); o.setAttribute("aria-label", "La formule");
      guet = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { guet.disconnect(); poser(k0); } }, { threshold: 0.2 }); if (F.apercu) poser(k0); else { montant(m, F0[k0].prix.replace(/\d/g, "0")); guet.observe(m); }   // dans l'admin, le prix est montré tout de suite
    }
    $$("#formule .cta").forEach(F.magnetique); F.reveler();
    if ($("#recit")) await F.recit($("#recit"), p, d.recit[p.univers], (date) => vers(`${p.titre} : ${choisie.nom}`, date));
  }

  (async () => {
    F.charpente({ surPhoto: true }); $(".tete").classList.remove("debut"); $(".socle")?.classList.remove("attend");
    await page(); F.surUnivers(page);
    // l'en-tête reste sur la photo tant qu'on la voit
    const tete = $(".tete"), suivre = () => tete.classList.toggle("sur-photo", scrollY < $(".f-tete").offsetHeight - 70); addEventListener("scroll", suivre, { passive: true }); requestAnimationFrame(suivre);
    await F.pied();
  })();
})();
