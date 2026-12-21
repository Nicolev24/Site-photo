/* ============================================================
   L'OUVERTURE — la lumière d'abord.
   1. le nom sort de sa ligne, noir sur clair ;
   2. le rideau de l'obturateur monte : le nom s'inverse au passage,
      et s'élargit comme un zoom en laissant la place au sujet ;
   3. derrière, on ne voit que de la lumière ; la mise au point se
      fait, le cadre accroche un visage et passe au vert.
   Ensuite, la mise au point suit la souris ou le doigt.
   ============================================================ */
(function () {
  "use strict";
  const F = window.F, { $, borne, mix, c } = F;

  const VUES = {
    particuliers: {
      cle: "etincelles", photo: F.racine + "scenes/etincelles.webp", prof: F.racine + "scenes/etincelles-prof.webp", sujet: F.racine + "scenes/etincelles-sujet.webp", infos: F.racine + "scenes/etincelles.json",
      alt: "Première danse des mariés entre deux fontaines d'étincelles", trou: [0.302, 0.4], tete: 0.135, visage: [0.385, 0.214], plan: 0.62, loin: [0.222, 0.4], planLoin: 0.1, y: 0.52, tel: 0.3, bas: [0.3, 0.52, 0.34, 0.74], basTel: [0.3, 0.66, 0.3, 0.9], nomY: 0.103,
    },
    commerces: {
      cle: "salon", photo: F.racine + "scenes/salon.webp", prof: F.racine + "scenes/salon-prof.webp", sujet: F.racine + "scenes/salon-sujet.webp", infos: F.racine + "scenes/salon.json",
      alt: "Un barbier au travail dans son salon, sous des néons hexagonaux", trou: [0.335, 0.425], tete: 0.255, visage: [0.383, 0.32], plan: 0.36, loin: [0.62, 0.42], planLoin: 0.16, y: 0.46, tel: 0.36, bas: [0.42, 0.55, 0.5, 0.78], basTel: [0.5, 0.62, 0.52, 0.88], nomY: 0.15,
    },
  };

  F.ouverture = async (sec) => {
    const volet = $(".volet", sec), dedans = $(".volet-int", sec), toile = $(".toile", sec), encre = $(".encre", sec), secours = $("img", sec), af = $(".af", sec), tiers = $(".tiers", sec), astuce = $(".astuce", sec), socle = $(".socle");
    const deja = (() => { try { const v = sessionStorage.getItem("futur-vu"); sessionStorage.setItem("futur-vu", "1"); return !!v || !!location.hash; } catch (e) { return false; } })();
    if (astuce && !F.souris) astuce.textContent = "Touchez la photo : le point suit votre doigt";
    const poserFin = () => { F.montrer(sec); sec.classList.add("prete"); document.documentElement.classList.remove("ouvre"); socle?.classList.remove("attend"); astuce?.classList.add("vu"); };

    if (!deja && !F.calme) document.documentElement.classList.add("ouvre"), volet.style.transform = "translate3d(0, 100%, 0)", dedans.style.transform = "translate3d(0, -100%, 0)";
    let signe, obj, vue = VUES[F.univers()];
    try { signe = await F.signe(); } catch (e) {}
    const bande = document.createElement("canvas"), bx = bande.getContext("2d"), ex = encre.getContext("2d");
    const dpr = () => Math.min(2, devicePixelRatio || 1);

    /* ---------- Mise en place du nom ---------- */
    const Z = window.Signe.zoom, dec = (t, k) => t.map((v) => borne(v + k));
    const ajuster = (mot, base, largeurEm) => { let a = -1, b = 1; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (signe.mesurer(mot, dec(base, m)).l < largeurEm) a = m; else b = m; } return dec(base, (a + b) / 2); };
    let plan = null;
    function composer() {
      const L = sec.clientWidth, H = sec.clientHeight, m = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--m")) || (L < 900 ? 16 : borne(L * 0.021, 16, 34)), cap = signe.d.cap;
      const lignes = [];
      if (L / H > 1.05) {
        vue.x = 0.5; vue.haut = 0; vue.yy = vue.y;
        // le trou laissé pour la tête, à l'écran
        const re = L / H, rp = 2264 / 1508, k = re > rp ? rp / re : 1, w = re > rp ? 1 : re / rp, x0 = borne(0.5 - w / 2, 0, 1 - w);
        const g = (vue.trou[0] - x0) / w * L, d = (vue.trou[1] - x0) / w * L, r = L * 0.013, W1 = g + r - m, W2 = L - m - (d - r);
        const l1 = (k) => signe.mesurer("Nicolas", Array(7).fill(k)).l, l2 = (k) => signe.mesurer("Leveugle", Array(8).fill(k)).l;
        let s = W2 / l2(0.86); s = Math.min(Math.max(s, W1 / l1(1), W2 / l2(1)), W1 / l1(0), W2 / l2(0), H * 0.27 / cap);
        const y = Math.max(74, H * vue.nomY) + cap * s;
        lignes.push({ mot: "Nicolas", s, x: m, y, t: ajuster("Nicolas", Z(7, 0, 0.12), W1 / s), xs: m }, { mot: "Leveugle", s, x: L - m - W2, y, t: ajuster("Leveugle", Z(8, 0.7, 1), W2 / s), xs: null });
        lignes[1].xs = m + (l1(0) + 0.16) * s;
      } else {
        const W = L - 2 * m, t1 = Z(7, 0.1, 0.52), t2 = Z(8, 0.5, 1), s1 = W / signe.mesurer("Nicolas", t1).l, s2 = W / signe.mesurer("Leveugle", t2).l, y1 = 62 + cap * s1, y2 = y1 + cap * s2 + 13;
        lignes.push({ mot: "Nicolas", s: s1, x: m, y: y1, t: t1, xs: m }, { mot: "Leveugle", s: s2, x: m, y: y2, t: t2, xs: m });
        // la tête arrive au bas du nom : on descend la photo juste ce qu'il faut
        const h = borne((y2 - cap * s2 * 0.34) / H - vue.tete, 0, 0.17); vue.x = vue.tel; vue.haut = h; vue.yy = 0.5 - h;
      }
      const haut = lignes[0].y - cap * lignes[0].s - 12, bas = lignes[lignes.length - 1].y + lignes[lignes.length - 1].s * 0.24;
      plan = { L, H, lignes, haut, bas };
      vue.ombre = L / H > 1.05 ? vue.bas : vue.basTel; if (obj?.actuelle) { Object.assign(obj.actuelle, { x: vue.x, y: vue.yy, haut: vue.haut, bas: vue.ombre }); }
    }
    /** Dessine le nom. k : 0 = serré, 1 = ouvert. sort : 0..1, les lettres sortent de leur ligne. dy : décalage. */
    function nom(ctx, k, { sort = 1, dy = 0, couleur = "#fff", loupe = null } = {}) {
      const cap = signe.d.cap; let n = 0;
      for (const l of plan.lignes) {
        const t0 = l.t.map(() => 0.02), t = l.t.map((v, i) => mix(t0[i], v, k)), x = mix(l.xs, l.x, k), larg = mix(signe.mesurer(l.mot, t0).l, signe.mesurer(l.mot, l.t).l, k) * l.s;
        const tt = loupe ? window.Signe.loupe(t, (loupe - x) / larg, 0.32) : t;
        ctx.save(); ctx.fillStyle = couleur; ctx.beginPath(); ctx.rect(0, l.y + dy - cap * l.s - 8, plan.L, cap * l.s + (sort < 1 ? 9 : l.s * 0.26 + 9)); ctx.clip();
        const d = n; signe.mot(ctx, l.mot, tt, x, l.y + dy, larg, { voile: (i) => ({ a: 1, dy: sort >= 1 ? 0 : (1 - c.sortie(borne(sort * 1.9 - (i + d) * 0.055))) * 0.98 }) });
        ctx.restore(); n += l.mot.length;
      }
    }
    function nomEncre(k, sort, dy) {
      const d = dpr(); if (encre.width !== Math.round(plan.L * d) || encre.height !== Math.round(plan.H * d)) { encre.width = Math.round(plan.L * d); encre.height = Math.round(plan.H * d); }
      ex.setTransform(d, 0, 0, d, 0, 0); ex.clearRect(0, 0, plan.L, plan.H); nom(ex, k, { sort, dy, couleur: getComputedStyle(document.body).color });
    }
    function nomPhoto(k, { sort = 1, dy = 0, loupe = null } = {}) {
      if (!obj) return; const d = dpr(), y0 = Math.max(0, plan.haut + dy - 4), h = plan.bas - plan.haut + 8, l = Math.round(plan.L * d), hh = Math.round(h * d);
      if (bande.width !== l || bande.height !== hh) { bande.width = l; bande.height = hh; }
      bx.setTransform(d, 0, 0, d, 0, 0); bx.clearRect(0, 0, plan.L, h); bx.translate(0, -y0); nom(bx, k, { sort, dy, loupe });
      obj.texte(bande, [0, y0 / plan.H, 1, h / plan.H]);
    }

    /* ---------- La photo ---------- */
    try { obj = new window.Objectif(toile, { taps: F.tel() ? 56 : 80 }); obj.surveiller(); } catch (e) { obj = null; toile.remove(); }
    if (signe) composer();
    const charge = obj ? obj.preparer(Object.assign({}, vue)).catch(() => null) : Promise.resolve(null);

    const cadreAf = (px, py, taille = 92) => { af.style.width = af.style.height = taille + "px"; af.style.margin = `${-taille / 2}px 0 0 ${-taille / 2}px`; af.style.transform = `translate3d(${px}px, ${py}px, 0)`; };
    const accrocher = async (px, py) => {
      cadreAf(px, py); af.classList.remove("fait"); if (F.calme) return;
      const a = af.animate([{ opacity: 0, scale: 1.7 }, { opacity: 1, scale: 1.18, offset: 0.35 }, { opacity: 1, scale: 0.94, offset: 0.62 }, { opacity: 1, scale: 1 }], { duration: 640, easing: "cubic-bezier(.3,0,.2,1)", fill: "forwards" });
      await a.finished.catch(() => {}); af.classList.add("fait"); await new Promise((r) => setTimeout(r, 620)); af.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: "forwards" });
    };

    let pret = false, k = 0;
    const finir = () => { volet.style.transform = dedans.style.transform = ""; encre.style.display = "none"; k = 1; pret = true; };

    const enSecours = () => {
      sec.classList.add("sans");
      secours.hidden = false; secours.src = vue.photo; secours.style.objectPosition = `${plan && plan.L / plan.H > 1.05 ? 50 : 22}% 50%`; toile.remove(); pret = false;
      if (signe && plan) { encre.style.display = ""; encre.style.zIndex = 2; encre.style.color = "#fff"; const d = dpr(); encre.width = plan.L * d; encre.height = plan.H * d; ex.setTransform(d, 0, 0, d, 0, 0); nom(ex, 1, { couleur: "#f0f0f3" }); }
    };
    if (!obj || !signe) { finir(); poserFin(); enSecours(); return; }
    obj.siPerdu = enSecours;

    /* ---------- Le déroulé ---------- */
    if (F.calme) {
      const p = await charge; if (p) { Object.assign(p, { x: vue.x, y: vue.yy, haut: vue.haut, bas: vue.ombre }); obj.montrer(p); obj.regler({ texte: 1 }); nomPhoto(1); } finir(); poserFin();
    } else {
      const centre = () => (F.tel() ? plan.H * 0.36 : plan.H * 0.5) - (plan.haut + plan.bas) / 2;
      let passe = false; const passer = () => { passe = true; };
      ["wheel", "touchmove", "keydown"].forEach((t) => addEventListener(t, passer, { once: true, passive: true }));
      let sorti = Promise.resolve();
      if (!deja) sorti = new Promise((ok) => F.anime({ duree: 760, courbe: c.lin, maj: (_, t) => nomEncre(0, t, centre()), fin: ok }));
      const [p] = await Promise.all([charge, sorti]);
      if (!p) { finir(); poserFin(); enSecours(); return; }
      Object.assign(p, { x: vue.x, y: vue.yy, haut: vue.haut, bas: vue.ombre }); obj.montrer(p); obj.regler({ voile: 1, texte: 1, plan: vue.plan, expo: 1.16 });
      // Tout se tient dans une seule partition (en millisecondes) : rideau, zoom du nom, mise au point
      const D = deja ? { t: 1250, rideau: null, zoom: [0, 900], net: [0, 900], af: 260, ui: 160 } : { t: 2350, rideau: [0, 880], zoom: [430, 1650], net: [620, 1850], af: 1180, ui: 1020 };
      const dy0 = deja ? 0 : centre(), k0 = deja ? 0.35 : 0, part = (ms, [de, a]) => borne((ms - de) / (a - de)); let lents = 0, avant = 0, dernK = -1, dernDy = -1; obj.direct = true;   // les deux couches du nom sont dessinées dans la même image
      setTimeout(() => { const [vx, vy] = obj.versEcran(...vue.visage); accrocher(vx * plan.L, vy * plan.H); }, D.af);
      setTimeout(poserFin, D.ui);
      F.anime({ duree: D.t, courbe: c.lin, maj: (_, t) => {
        const ms = t * D.t, now = performance.now(); if (avant && now - avant > 42 && ++lents === 7) obj.alleger(); avant = now;
        const kz = mix(k0, 1, c.traverse(part(ms, D.zoom))); let dy = 0;
        if (D.rideau) {
          const r = part(ms, D.rideau), m = c.traverse(r); dy = dy0 * (1 - m); volet.style.transform = `translate3d(0, ${(1 - m) * 100}%, 0)`; dedans.style.transform = `translate3d(0, ${-(1 - m) * 100}%, 0)`;
          if (r < 1) nomEncre(kz, 1, dy); else if (encre.style.display !== "none") encre.style.display = "none";
        }
        if (kz !== dernK || dy !== dernDy) { nomPhoto(kz, { dy }); dernK = kz; dernDy = dy; }
        const u = passe ? 1 : part(ms, D.net), fin = part(ms, [D.net[1], D.t]);      // après le point, un vrai autofocus dépasse un peu puis revient
        Object.assign(obj.etat, { voile: Math.max(1 - c.traverse(u), Math.sin(fin * Math.PI) * 0.06), expo: mix(1.16, 1, u), temps: ms / 420 }); obj.dessiner();
      }, fin: () => { obj.direct = false; obj.regler({ voile: 0 }); finir(); } });
    }

    /* ---------- La mise au point suit la souris ou le doigt ---------- */
    let prevu = 0, repos; const maj = () => { prevu ||= requestAnimationFrame(() => { prevu = 0; obj.regler({ plan: rp.x, ouv: Math.max(0, ro.x) }); }); };
    const rp = new F.Ressort(maj, { raideur: 70, frein: 15, precision: 0.002 }), ro = new F.Ressort(maj, { raideur: 46, frein: 14, precision: 0.004 }); rp.poser(vue.plan);
    let ax = 0, ay = 0, vert; const posAf = () => cadreAf(rx.x, ry.x, 78), rx = new F.Ressort(posAf, { raideur: 190, frein: 22, precision: 0.1 }), ry = new F.Ressort(posAf, { raideur: 190, frein: 22, precision: 0.1 });
    const viser = (e, tap) => {
      if (!pret || F.calme || e.target.closest("a, button, .onglets")) return; const r = sec.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y > r.height) return;
      rp.vers(obj.profondeur(x / r.width, y / r.height)); ro.vers(tap ? 3 : 2.5);
      if (af.dataset.on !== "1") { af.dataset.on = "1"; rx.poser(x); ry.poser(y); af.getAnimations().forEach((a) => a.cancel()); af.style.transition = "opacity .18s"; } af.style.opacity = 1; af.classList.remove("fait"); rx.vers(x); ry.vers(y);
      clearTimeout(vert); vert = setTimeout(() => af.classList.add("fait"), 330);
      clearTimeout(repos); repos = setTimeout(() => { ro.vers(0); af.style.opacity = 0; af.dataset.on = ""; }, tap ? 3600 : 1500); astuce?.classList.remove("vu");
    };
    let touche = false; const demo = () => {
      if (touche || !pret || F.calme || scrollY > 40 || document.hidden) return; const [x, y] = obj.versEcran(...vue.loin), px = x * plan.L, py = y * plan.H; if (x < 0.03 || x > 0.97) return;
      const [vx, vy] = obj.versEcran(...vue.visage); af.getAnimations().forEach((a) => a.cancel()); af.style.transition = "opacity .25s"; rx.poser(vx * plan.L); ry.poser(vy * plan.H); af.classList.remove("fait"); af.style.opacity = 1; af.dataset.on = "1";
      rp.vers(vue.planLoin); ro.vers(2.7); rx.vers(px); ry.vers(py); setTimeout(() => !touche && af.classList.add("fait"), 760);
      setTimeout(() => { if (touche) return; af.classList.remove("fait"); rp.vers(vue.plan); rx.vers(vx * plan.L); ry.vers(vy * plan.H); }, 1900);
      setTimeout(() => { if (touche) return; af.classList.add("fait"); ro.vers(0); }, 2700); setTimeout(() => { if (touche) return; af.style.opacity = 0; af.dataset.on = ""; }, 3500);
    }; setTimeout(demo, 5200);
    ["pointerdown", "pointermove"].forEach((t) => sec.addEventListener(t, (e) => { if (e.type === "pointerdown" || e.pointerType === "mouse") touche = true; }, { passive: true }));
    if (F.souris) { let dern = 0; sec.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" && e.timeStamp - dern > 24 && scrollY < innerHeight * 0.5) { dern = e.timeStamp; viser(e); } }, { passive: true }); }
    sec.addEventListener("click", (e) => { if (!F.souris) viser(e, true); });

    /* En descendant, la photo repart dans le flou (ordinateur) */
    if (F.souris && !F.calme) { let id = 0; addEventListener("scroll", () => { id ||= requestAnimationFrame(() => { id = 0; if (!pret) return; const t = borne(scrollY / plan.H); if (t < 1) obj.regler({ voile: t < 0.06 ? 0 : (t - 0.06) * 0.62 }); }); }, { passive: true }); }

    /* Particulier <-> Commerce : on perd le point, la photo change, on le refait */
    F.surUnivers(async (u) => {
      vue = VUES[u]; pret = false; ro.vers(0); const suiv = obj.preparer(Object.assign({}, vue));
      await new Promise((ok) => F.anime({ duree: 420, courbe: c.traverse, maj: (v) => { obj.regler({ voile: v }); nomPhoto(1 - v * 0.75); }, fin: ok }));
      const p = await suiv; composer(); Object.assign(p, { x: vue.x, y: vue.yy, haut: vue.haut, bas: vue.ombre }); obj.montrer(p); rp.poser(vue.plan);
      F.anime({ duree: 1000, courbe: c.sortie, maj: (v) => nomPhoto(mix(0.25, 1, v)) });
      F.anime({ duree: 1150, courbe: c.traverse, maj: (v) => obj.regler({ voile: 1 - v }), fin: () => { pret = true; const [x, y] = obj.versEcran(...vue.visage); accrocher(x * plan.L, y * plan.H); } });
    });

    let l0 = innerWidth, h0 = innerHeight; addEventListener("resize", () => { if (innerWidth === l0 && Math.abs(innerHeight - h0) < 130 && F.tel()) return; l0 = innerWidth; h0 = innerHeight; composer(); obj.redessiner(); requestAnimationFrame(() => nomPhoto(1)); });
    window.__ouverture = { obj, nomPhoto, vue: () => vue };
  };
})();
