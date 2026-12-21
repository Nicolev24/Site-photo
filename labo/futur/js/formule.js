/* UN PROJET — tout le détail est ici, et seulement ici : le prix (la barre s'étire sur la journée), puis avant, pendant, après. */
(function () {
  "use strict";
  const F = window.F, { $, $$ } = F;
  const IMG = { mariage: ["images/mariages/bouquet-chateau.jpg", "50% 58%"], seance: ["labo:saut|800|1400", "50% 40%"], evenement: ["images/mariages/bouquets-leves.jpg", "50% 52%"], "photos-commerce": ["images/commerces/salon-vue-ensemble.jpg", "50% 40%"], site: ["images/commerces/outils-miroir.jpg", "50% 45%"] };
  // Mariage : les moments de la journée, et ce que chaque formule couvre
  const JOURNEE = { moments: ["Préparatifs", "Cérémonie", "Photos de groupe", "Séance de couple", "Vin d'honneur", "Repas", "Ouverture du bal"], couvre: [[1, 3], [1, 4], [0, 6]] };
  const heures = (t) => { const m = t.match(/(\d+) h ?(\d+)?/); return m ? +m[1] + (m[2] ? +m[2] / 60 : 0) : 0; };

  function montant(el, prix) {
    const n = prix.match(/^(\d+)\s*€$/); if (!n) { el.className = "montant texte"; el.innerHTML = `<span>${F.t(prix)}</span>`; el._n = null; return; }
    const c = [...n[1]]; if (el._n !== c.length) { el.className = "montant"; el.innerHTML = c.map(() => `<span class="c"><span>${[...Array(10).keys()].map((i) => `<i>${i}</i>`).join("")}</span></span>`).join("") + '<span style="margin-left:.14em">€</span>'; el._n = c.length; el.offsetWidth; }
    el.setAttribute("aria-label", `${n[1]} euros`); $$(".c > span", el).forEach((s, i) => { s.style.transitionDelay = i * 55 + "ms"; s.style.transform = `translateY(${-c[i] * 0.8}em)`; });
  }

  (async () => {
    F.charpente({ surPhoto: true }); $(".tete").classList.remove("debut"); $(".socle")?.classList.remove("attend");
    const d = await F.lire("tarifs.json"), id = new URLSearchParams(location.search).get("projet"), p = d.projets.find((x) => x.id === id) || d.projets[0], z = $("#formule"), [src, pos] = IMG[p.id], F0 = p.formules, f1 = F0.find((f) => !f.devis);
    document.title = `${p.nom}, tarifs, Nicolas Leveugle, photographe à Ath (maquette)`;
    const nomC = p.nom.replace("Photos de votre commerce", "Vos photos");
    z.innerHTML = `<header class="f-tete ouverture-courte" data-ton="sombre"><div class="photo">${F.image(src, p.alt, { position: pos, eager: true })}</div><div class="grille"><h1 class="t-xl point">${F.t(nomC)}</h1><p class="corps monte">${F.t(p.promesse)}</p><p class="des monte">${F.t(f1 ? "dès " + f1.prix : "maquette offerte")}</p></div></header>
      ${F0.length ? `<section class="duree grille" id="duree"><h2 class="t-l point">Combien de temps ensemble ?</h2><div id="choix"></div><p class="montant" role="text"></p><ul class="compris"></ul>
        <div class="journee"><div class="rail"><i></i></div><ol></ol><p class="dit" aria-live="polite"></p></div><div style="grid-column:1/-1">${F.cta("Réserver cette formule", "contact.html")}</div></section>` : `<section class="duree grille"><h2 class="t-l point" style="grid-column:1/span 9">Un prix fixe, donné avant de commencer.</h2><p class="corps monte" style="grid-column:1/-1;margin-top:-1em">${F.t("Il dépend de quatre choses :")}</p><ul class="compris" style="grid-column:1/span 7">${p.facteurs.map((x) => `<li>${F.t(x)}</li>`).join("")}</ul><div style="grid-column:1/-1">${F.cta("Recevoir ma maquette offerte", "contact.html?pour=commerces&formule=" + encodeURIComponent("Site web (devis)"))}</div></section>`}
      ${p.id === "site" ? `<section class="recevez grille"><h2 class="t-l point">Ce que vous recevez</h2><ul>${p.recevez.map((r) => `<li><p class="t-m">${F.t(r.titre)}</p><p>${F.t(r.texte)}</p></li>`).join("")}</ul></section>
      <section class="recevez grille"><h2 class="t-l point">Par exemple</h2><ul>${p.exemples.map((e) => `<li><p class="t-m">${F.t(e.titre)}</p><p>${F.t(e.texte)}</p></li>`).join("")}</ul></section>
      <section class="parcours grille" data-ton="sombre"><h2 class="t-l point">Du premier message au site</h2><ol>${p.etapes.map((e, i) => `<li><p class="num">${i + 1}</p><p class="t-m">${F.t(e.titre)}</p><p>${F.t(e.texte)}</p></li>`).join("")}</ol></section>` : `<div id="recit"></div>`}
      <section class="fin-page grille"><h2 class="t-l point">Une question avant de réserver ?</h2><div class="monte">${F.cta("M'écrire", "contact.html")}</div></section>
      <p class="petit mention">${F.t([p.note || (p.etapes.some((e) => /acompte de 30/.test(e.texte)) ? "Un acompte de 30 % bloque la date." : ""), p.options.map((o) => `${o.nom} : ${o.prix}.`).join(" "), d.deplacement.nom + " : " + d.deplacement.prix.replace(/^./, (x) => x.toLowerCase()) + ", " + d.deplacement.detail + ".", d.mention_tva].filter(Boolean).join(" "))}</p>`;
    // l'en-tête reste sur la photo tant qu'on la voit
    const tete = $(".tete"), h = $(".f-tete"); const suivre = () => tete.classList.toggle("sur-photo", scrollY < h.offsetHeight - 70); addEventListener("scroll", suivre, { passive: true }); requestAnimationFrame(suivre);

    let choisie = F0.find((f) => f.phare) || F0[0];
    if (F0.length) {
      const m = $(".montant"), l = $(".compris"), i = $(".journee .rail i"), ol = $(".journee ol"), dit = $(".journee .dit"), cta = $("#duree .cta"), max = Math.max(...F0.map((f) => heures(f.duree))), mar = p.id === "mariage" && F0.length === 3, cases = mar ? JOURNEE.moments : max ? Array.from({ length: Math.ceil(max) }, (_, k) => `${k + 1} h`) : [];
      ol.innerHTML = cases.map((c) => `<li>${F.t(c)}</li>`).join(""); ol.parentElement.style.setProperty("--n", cases.length); if (!cases.length) $(".journee").hidden = true;
      const poser = (k) => {
        const f = (choisie = F0[k]); montant(m, f.prix); l.innerHTML = f.inclus.map((x) => `<li>${F.t(x)}</li>`).join(""); if (!F.calme) l.animate([{ opacity: 0, filter: "blur(9px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" });
        let a, b; const n = cases.length; if (mar) [a, b] = [JOURNEE.couvre[k][0] / n, (JOURNEE.couvre[k][1] + 1) / n]; else [a, b] = [0, f.devis ? 1 : heures(f.duree) / n];
        i.style.setProperty("--g", a * 100 + "%"); i.style.setProperty("--d", (1 - b) * 100 + "%"); $$("li", ol).forEach((c, q) => c.classList.toggle("oui", (q + 0.5) / n > a && (q + 0.5) / n < b)); dit.textContent = F.fr(`${f.nom} : ${f.duree.replace(/^./, (x) => x.toLowerCase())}.`);
        cta.href = `contact.html?pour=${p.univers}&formule=${encodeURIComponent(`${nomC} : ${f.nom}`)}`; $(".cta-t i", cta).textContent = f.devis ? "Demander un devis" : "Réserver cette formule";
      };
      const k0 = Math.max(0, F0.findIndex((f) => f.phare)), o = $("#choix"); F.onglets(o, F0.map((f, k) => ({ v: k, t: f.nom.replace(/^(Formule|Séance|Événement) /, "").replace(/^./, (x) => x.toUpperCase()) })), k0, (v) => poser(+v));
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); poser(k0); } }, { threshold: 0.2 }); montant(m, F0[k0].prix.replace(/\d/g, "0")); io.observe(m);
    }
    $$(".cta").forEach(F.magnetique); F.reveler();
    if ($("#recit")) await F.recit($("#recit"), p, (date) => `contact.html?pour=${p.univers}&date=${date}&formule=${encodeURIComponent(`${nomC} : ${choisie.nom}`)}`);
    await F.pied();
  })();
})();
