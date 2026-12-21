/* ============================================================
   À VOUS D'ESSAYER — maintenir pour faire le point, relâcher
   pour déclencher (page « Qui suis-je »).
   ============================================================ */
(function () {
  "use strict";
  const F = window.F, { $, $$, borne, mix, c } = F;
  let nettoyer = [];

  const CIBLES = {
    particuliers: [{ n: "feuille", x: 0.53, y: 0.46, ty: 0.5, plan: 0.97, vise: [0.545, 0.425] }, { n: "instantanee", x: 0.5, y: 0.46, ty: 0.46, plan: 0.78, vise: [0.49, 0.49] }, { n: "etincelles", x: 0.4, y: 0.5, ty: 0.5, tx: 0.33, plan: 0.62, vise: [0.362, 0.19] }],
    commerces: [{ n: "ciseaux", x: 0.5, y: 0.42, ty: 0.45, plan: 0.75, vise: [0.55, 0.36] }, { n: "salon", x: 0.45, y: 0.5, ty: 0.5, tx: 0.38, plan: 0.36, vise: [0.383, 0.32] }],
  };
  function declic() {
    const s = document.createElement("section"); s.className = "declic"; s.id = "essayer"; s.dataset.ton = "sombre";
    s.innerHTML = `<canvas class="toile" aria-hidden="true"></canvas><div class="ombre"></div>
      <div class="viseur" aria-hidden="true"><svg preserveAspectRatio="none"><path/></svg></div><div class="af" aria-hidden="true"><svg viewBox="0 0 90 90"><path d="M2 26V14A12 12 0 0 1 14 2h12M64 2h12a12 12 0 0 1 12 12v12M88 64v12a12 12 0 0 1-12 12H64M26 88H14A12 12 0 0 1 2 76V64"/></svg></div>
      <div class="dit"><h2 class="t-xl point">À vous d’essayer.</h2><p class="corps monte">Le point, puis le bon moment.</p></div>
      <div class="pression"><p class="consigne" id="consigne" aria-live="polite">Maintenez pour faire le point</p><button class="declencheur" type="button" aria-describedby="consigne" aria-label="Déclencheur"><svg viewBox="0 0 88 88"><circle cx="44" cy="44" r="41"/><circle class="fait" cx="44" cy="44" r="41" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg><span class="coeur"></span></button></div>
      <div class="tirages" aria-hidden="true"></div><div class="eclair"></div>`;
    const toile = $(".toile", s), b = $(".declencheur", s), dit = $(".consigne", s), arc = $(".fait", s), af = $(".af", s), v = $(".viseur", s), ecl = $(".eclair", s), tir = $(".tirages", s);
    const liste = CIBLES[F.univers()]; let obj, n = 0, p = 0, phase = "attente", stop = () => {}, visible = false, idT = 0;
    const coins = () => { const l = v.clientWidth, h = v.clientHeight, k = 34, r = 20; $("svg", v).setAttribute("viewBox", `0 0 ${l} ${h}`); $("path", v).setAttribute("d", `M0 ${k}V${r}A${r} ${r} 0 0 1 ${r} 0H${k}M${l - k} 0H${l - r}A${r} ${r} 0 0 1 ${l} ${r}V${k}M${l} ${h - k}V${h - r}A${r} ${r} 0 0 1 ${l - r} ${h}H${l - k}M${k} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${h - k}`); };
    const cible = () => liste[n % liste.length];
    const fiche = (q) => ({ cle: q.n, photo: `${F.racine}scenes/${q.n}.webp`, prof: `${F.racine}scenes/${q.n}-prof.webp`, infos: `${F.racine}scenes/${q.n}.json`, x: F.tel() ? q.tx ?? q.x : q.x, y: F.tel() ? q.ty : q.y, bas: [0.2, 0.36, 0.24, 0.6] });
    async function charger(k) { const q = liste[k % liste.length], r = await obj.preparer(fiche(q)); Object.assign(r, { x: fiche(q).x, y: fiche(q).y }); return r; }
    const placer = (q, taille) => { const [x, y] = obj.versEcran(...q.vise); af.style.width = af.style.height = taille + "px"; af.style.margin = `${-taille / 2}px 0 0 ${-taille / 2}px`; af.style.transform = `translate3d(${x * s.clientWidth}px, ${y * s.clientHeight}px, 0)`; };
    // k : 0 = que de la lumière, 1 = le point est fait
    const regler = (k) => {
      p = k; const q = cible(), a = borne(k / 0.86); arc.setAttribute("stroke-dashoffset", 1 - k); obj.regler({ voile: mix(0.92, 0, c.traverse(a)), ouv: mix(1.4, 2.5, a), plan: q.plan });
      placer(q, mix(210, 118, c.sortie(borne(k * 1.05)))); af.style.opacity = borne(k * 5); af.classList.toggle("fait", k >= 1); v.style.color = k >= 1 ? "var(--net-vif)" : "";
    };
    const flotte = (t) => { idT = 0; if (!visible || phase === "net") return; obj.regler({ temps: t / 1000 }); idT = requestAnimationFrame(flotte); };
    const presser = () => {
      if (!obj || phase === "tire" || phase === "tient") return; if (phase === "net") return suivante();
      phase = "tient"; b.classList.add("presse"); dit.textContent = "Ne bougez plus…"; stop(); const de = p;
      stop = F.anime({ duree: (1 - de) * 1500 + 1, courbe: c.lin, maj: (x) => regler(mix(de, 1, x)), fin: () => { phase = "pret"; b.classList.add("pret"); dit.textContent = "Net. Relâchez !"; navigator.vibrate?.(18); } });
    };
    const relacher = () => {
      if (phase === "tient") { stop(); phase = "attente"; b.classList.remove("presse"); dit.textContent = p > 0.12 ? "Presque. Maintenez encore" : "Maintenez pour faire le point"; const de = p; stop = F.anime({ duree: 420, courbe: c.sortie, maj: (x) => regler(mix(de, 0, x)) }); }
      else if (phase === "pret") declencher();
    };
    function declencher() {
      phase = "tire"; b.classList.remove("presse", "pret"); navigator.vibrate?.([10, 40, 10]);
      ecl.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], { duration: F.calme ? 1 : 190 });
      setTimeout(() => {
        obj.regler({ voile: 0 }); obj.dessiner();
        const f = document.createElement("figure"), k = document.createElement("canvas"), w = 220, h = 275; k.width = w; k.height = h; const T = toile, r = Math.max(w / T.width, h / T.height), [cx, cy] = obj.versEcran(...cible().vise), lw = w / r, lh = h / r;
        k.getContext("2d").drawImage(T, borne(cx * T.width - lw / 2, 0, T.width - lw), borne(cy * T.height - lh / 2, 0, T.height - lh), lw, lh, 0, 0, w, h); f.append(k); tir.prepend(f); while (tir.children.length > 4) tir.lastChild.remove();
        if (!F.calme) { const a = f.getBoundingClientRect(), z = s.getBoundingClientRect(); f.animate([{ transform: `translate(${z.left + z.width / 2 - a.left - a.width / 2}px, ${z.top + z.height / 2 - a.top - a.height / 2}px) scale(${Math.min(5.5, z.height * 0.62 / a.height)})`, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: "none", opacity: 1 }], { duration: 900, easing: "cubic-bezier(.6,0,.1,1)" }); }
        af.style.opacity = 0; v.style.color = ""; F.anime({ duree: 1100, courbe: c.sortie, maj: (x) => obj.regler({ ouv: mix(2.5, 0, x) }) });
        arc.setAttribute("stroke-dashoffset", 1); phase = "net"; dit.textContent = "Encore une ?"; charger(n + 1).catch(() => {});
      }, F.calme ? 0 : 80);
    }
    async function suivante() {
      phase = "tire"; dit.textContent = "…"; await new Promise((ok) => F.anime({ duree: 460, courbe: c.traverse, maj: (x) => obj.regler({ voile: x * 0.92, ouv: x * 1.4 }), fin: ok }));
      n++; obj.montrer(await charger(n)); regler(0); phase = "attente"; dit.textContent = "Maintenez pour faire le point"; idT ||= requestAnimationFrame(flotte);
    }
    b.addEventListener("pointerdown", (e) => { if (e.button) return; e.preventDefault(); b.setPointerCapture(e.pointerId); presser(); }); ["pointerup", "pointercancel"].forEach((t) => b.addEventListener(t, relacher)); b.addEventListener("contextmenu", (e) => e.preventDefault());
    b.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); presser(); } }); b.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); relacher(); } });
    // lecteurs d'écran : un simple « activer » fait tout le geste
    b.addEventListener("click", (e) => { if (e.detail === 0 && phase === "attente") { presser(); const id = setInterval(() => { if (phase === "pret") { clearInterval(id); relacher(); } }, 120); } });
    const io = new IntersectionObserver(async (es) => {
      visible = es[es.length - 1].isIntersecting; if (!visible) return;
      if (!obj) {
        try { obj = new window.Objectif(toile, { taps: F.tel() ? 56 : 80 }); obj.surveiller(); obj.siPerdu = () => { if (visible) { toile.outerHTML = `<img class="secours" src="${F.racine}scenes/${cible().n}.webp" alt="">`; b.closest(".pression").hidden = true; } }; const r = await charger(0); obj.montrer(r); coins(); regler(0); } catch (e) { obj = null; toile.outerHTML = `<img class="secours" src="${F.racine}scenes/${liste[0].n}.webp" alt="">`; b.closest(".pression").hidden = true; return; }
      }
      if (!F.calme) idT ||= requestAnimationFrame(flotte);
    }, { rootMargin: "35% 0px" }); io.observe(s);
    const ro = new ResizeObserver(() => { coins(); if (obj?.actuelle) { Object.assign(obj.actuelle, { x: fiche(cible()).x, y: fiche(cible()).y }); placer(cible(), 118); } }); ro.observe(s);
    nettoyer.push(() => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(idT); visible = false; obj?.gl.getExtension("WEBGL_lose_context")?.loseContext(); });
    return s;
  }

  F.essai = () => { nettoyer.forEach((f) => f()); nettoyer = []; return declic(); };
})();
