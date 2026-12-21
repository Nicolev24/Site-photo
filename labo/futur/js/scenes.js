/* ============================================================
   LES SCÈNES
   Accueil            : Le déclic, la photo se fait au défilement.
   Page d'un projet   : le récit en trois temps
     Avant   : la lumière de votre date (ou la liste des photos, pour un commerce)
     Pendant : quelques photos en bande, qui penche avec la vitesse
     Après   : votre galerie et ses coups de cœur (ou les formats, pour un commerce)
   Règle : une info n'a qu'une seule place sur le site.
   ============================================================ */
(function () {
  "use strict";
  const F = window.F, { $, $$, borne, mix, c } = F, S = window.Lumiere;
  let nettoyer = [];

  /* ---------- Avant : la lumière de votre date ---------- */
  function lumiereDate(texte, vers, fin) {
    const an = S.parties(Date.now()).a + (S.parties(Date.now()).m >= 6 ? 1 : 0);
    let j = 8; while (new Date(Date.UTC(an, 5, j, 12)).getUTCDay() !== 6) j++;       // un samedi de juin
    const defaut = `${an}-06-${String(j).padStart(2, "0")}`, p = S.parties(Date.now()), auj = `${p.a}-${String(p.m).padStart(2, "0")}-${String(p.j).padStart(2, "0")}`;
    const s = document.createElement("section"); s.className = "temps date-lumiere grille"; s.id = "preparer";
    s.innerHTML = `<div class="intro"><p class="num">Avant</p><h2 class="t-xl point">Tout se prépare.</h2><p class="corps monte">${F.t(texte)} La plus belle lumière du jour dure une heure : choisissez votre date, je vous dis laquelle.</p></div>
      <div class="choix-date monte"><label for="date">Votre date</label><input type="date" id="date" value="${defaut}" min="${auj}"></div>
      <div class="ciel"><div class="couche noire"></div><div class="couche bleue"></div><div class="couche doree"></div><div class="couche jour"></div>
        <svg preserveAspectRatio="none" aria-hidden="true"><path class="arc"/><path class="arc-dore m"/><path class="arc-dore s"/><path class="horizon"/></svg>
        <div class="soleil" role="slider" tabindex="0" aria-label="Heure de la journée" aria-valuemin="0" aria-valuemax="1439"></div>
        <div class="sol"></div><output aria-live="off"><b></b><span></span></output><div class="reperes" aria-hidden="true"></div></div>
      <div class="resultat"><p class="t-m" id="phrase-lumiere" aria-live="polite"></p></div><a class="cta" href="contact.html"><span class="cta-t"><i>Réserver cette date</i></span><span class="cta-f">${F.fleche}${F.fleche}</span></a>`;
    const ciel = $(".ciel", s), svg = $("svg", s), sol = $(".soleil", s), gros = $("output b", s), etat = $("output span", s), champ = $("input", s), rep = $(".reperes", s), lien = $(".cta", s);
    let jour, base, L = 0, H = 0, ms = 0, stop = () => {};
    const DEB = 4.4, FIN = 23.6, xDe = (t) => ((t - base) / 3600000 - DEB) / (FIN - DEB) * L, tDe = (x) => base + (DEB + x / L * (FIN - DEB)) * 3600000, yDe = (d) => H * (0.735 - d / 64 * 0.53);
    const lisse = (x, a, b) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    function poser(t) {
      ms = t; const d = S.hauteur(t), e = S.etat(d); sol.style.transform = `translate3d(${xDe(t)}px, ${yDe(d)}px, 0)`; sol.style.opacity = mix(0.3, 1, lisse(d, -9, -1));
      sol.style.background = d < 8 ? `color-mix(in srgb, #ffd592 ${Math.round((1 - lisse(d, 0, 8)) * 100)}%, #fff8e6)` : "#fff8e6";
      gros.textContent = S.heure(t); etat.textContent = d > 6 ? "plein jour" : d > -0.833 ? "lumière dorée" : d > -6 ? "heure bleue" : "nuit";
      $(".bleue", s).style.opacity = lisse(d, -11, -5); $(".doree", s).style.opacity = lisse(d, -5, 0.5); $(".jour", s).style.opacity = lisse(d, 5, 15);
      const q = S.parties(t); sol.setAttribute("aria-valuenow", q.h * 60 + q.mn); sol.setAttribute("aria-valuetext", `${S.heure(t)}, ${e}`);
    }
    function tracer(anime) {
      L = ciel.clientWidth; H = ciel.clientHeight; if (!L || !champ.value) return; svg.setAttribute("viewBox", `0 0 ${L} ${H}`);
      const n = S.depuisIso(champ.value); jour = S.jour(n); const q = S.parties(n); base = n - (q.h * 60 + q.mn) * 60000;
      const trait = (a, b) => { let d = ""; for (let i = 0; i <= 90; i++) { const t = mix(a, b, i / 90); d += `${i ? "L" : "M"}${xDe(t).toFixed(1)} ${yDe(S.hauteur(t)).toFixed(1)}`; } return d; };
      $(".arc", s).setAttribute("d", trait(base + DEB * 3600000, base + FIN * 3600000)); $(".arc-dore.m", s).setAttribute("d", trait(jour.lever, jour.doreeMatinFin || jour.lever)); $(".arc-dore.s", s).setAttribute("d", trait(jour.doreeDebut || jour.coucher, jour.coucher));
      $(".horizon", s).setAttribute("d", `M0 ${yDe(-0.833)}H${L}`);
      const lv = xDe(jour.lever), dd = xDe(jour.doreeDebut), co = xDe(jour.coucher), et = L < 700;
      rep.innerHTML = `<span style="left:${Math.max(lv, et ? 36 : 62)}px">${et ? "" : "lever "}${S.heure(jour.lever)}</span>${co - dd > (et ? 52 : 150) ? `<span style="left:${dd}px">${et ? "" : "doré dès "}${S.heure(jour.doreeDebut)}</span>` : ""}<span style="left:${Math.min(co, L - (et ? 38 : 74))}px">${et ? "" : "coucher "}${S.heure(jour.coucher)}</span>`;
      $("#phrase-lumiere", s).textContent = F.fr(`${S.date(n).replace(/^./, (x) => x.toUpperCase())} : lumière dorée de ${S.heure(jour.doreeDebut)} à ${S.heure(jour.coucher)}. ${fin}`);
      lien.href = vers(champ.value);
      const but = mix(jour.doreeDebut, jour.coucher, 0.42); stop(); if (anime) { const de = ms && Math.abs(ms - but) < 864e5 ? ms : jour.midi - 2 * 3600000; stop = F.anime({ duree: 1700, courbe: c.expo, maj: (v) => poser(mix(de, but, v)) }); } else poser(but);
    }
    const glisser = (e) => { stop(); const r = ciel.getBoundingClientRect(); poser(tDe(borne(e.clientX - r.left, 0, L))); };
    let tient = false; ciel.addEventListener("pointerdown", (e) => { tient = true; ciel.setPointerCapture(e.pointerId); glisser(e); }); ciel.addEventListener("pointermove", (e) => tient && glisser(e)); ["pointerup", "pointercancel"].forEach((t) => ciel.addEventListener(t, () => (tient = false)));
    sol.addEventListener("keydown", (e) => { const k = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10 }[e.key]; if (k) { e.preventDefault(); stop(); poser(borne(ms + k * 60000, base + DEB * 3600000, base + FIN * 3600000)); } });
    champ.addEventListener("change", () => champ.value && tracer(true)); lien.addEventListener("click", () => (lien.href = vers(champ.value)));   // la formule choisie a pu changer entre-temps
    let vu = false; const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting) && !vu) { vu = true; tracer(true); } }, { threshold: 0.3 }); io.observe(ciel);
    const ro = new ResizeObserver(() => ciel.clientWidth !== L && tracer(false)); ro.observe(ciel); nettoyer.push(() => { io.disconnect(); ro.disconnect(); stop(); });
    return s;
  }

  /* ---------- Avant : la liste des photos (commerces) ---------- */
  function listePhotos(texte) {
    const L = [["La vitrine", "Ce qu'on voit en passant"], ["L'équipe", "Des visages, des prénoms"], ["Les produits", "Nets, bien éclairés"], ["Le geste", "Votre métier, sur le vif"], ["L'ambiance", "Le lieu, la lumière, les détails"], ["Les clients", "Avec leur accord"]];
    const s = document.createElement("section"); s.className = "temps date-lumiere grille"; s.id = "preparer";
    s.innerHTML = `<div class="intro"><p class="num">Avant</p><h2 class="t-xl point">Tout se prépare.</h2><p class="corps monte">${F.t(texte)} Touchez ce dont vous avez besoin.</p></div>
      <div class="liste-photos monte">${L.map(([n, d], i) => `<label><input type="checkbox" value="${F.h(n)}"${i < 2 ? " checked" : ""}><b>${F.t(n)}</b><small>${F.t(d)}</small></label>`).join("")}</div>
      <div class="resultat"><p class="t-m" aria-live="polite"></p></div><a class="cta" href="contact.html"><span class="cta-t"><i>Envoyer ma liste</i></span><span class="cta-f">${F.fleche}${F.fleche}</span></a>`;
    const maj = () => { const v = $$("input:checked", s).map((i) => i.value); $(".resultat p", s).textContent = F.fr(v.length ? `Votre liste : ${v.map((x) => x.replace(/^./, (l) => l.toLowerCase())).join(", ")}.` : "Votre liste est vide, on la fera ensemble."); $(".cta", s).href = "contact.html?pour=commerces" + (v.length ? "&liste=" + encodeURIComponent(v.join(", ")) : ""); };
    s.addEventListener("change", maj); maj(); return s;
  }

  /* ---------- Pendant : quelques photos, en bande ---------- */
  const ratio = (dims, src) => { const [l, h] = dims[src.split("|")[0]] || [4, 5]; return (l / h).toFixed(4); };
  function bande(titre, texte, photos, dims) {
    const s = document.createElement("section"); s.className = "temps jourj"; s.id = "jourj";
    s.innerHTML = `<div class="grille"><div class="intro"><p class="num">Pendant</p><h2 class="t-xl point">${F.t(titre)}</h2><p class="corps monte">${F.t(texte)}</p></div></div>
      <div class="bande" tabindex="0" role="group" aria-label="Photos, à faire glisser">${photos.map(([p, a]) => `<figure style="--r:${ratio(dims, p)}">${F.image(p, a, { sizes: "(max-width: 899px) 90vw, 50vw" })}</figure>`).join("")}</div><div class="regle" aria-hidden="true"><i></i></div>`;
    const b = $(".bande", s), i = $(".regle i", s); let av = 0, at = 0;
    const incline = new F.Ressort((x) => b.style.setProperty("--penche", x.toFixed(2) + "deg"), { raideur: 120, frein: 13, precision: 0.02 });
    const suivre = () => { const n = performance.now(), dt = Math.max(8, n - at), v = (b.scrollLeft - av) / dt; av = b.scrollLeft; at = n; i.style.transform = `translate3d(${(b.scrollLeft / Math.max(1, b.scrollWidth - b.clientWidth)) * ((i.parentElement.clientWidth || 72) - 72)}px, 0, 0)`; if (!F.calme) { incline.vers(borne(v * -2.6, -5.5, 5.5)); clearTimeout(b._t); b._t = setTimeout(() => incline.vers(0), 70); } };
    b.addEventListener("scroll", suivre, { passive: true });
    // à la souris : on attrape la bande et on la lance
    let x0 = null, s0 = 0, vx = 0, xa = 0, ta = 0, id = 0;
    b.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; cancelAnimationFrame(id); x0 = xa = e.clientX; ta = e.timeStamp; s0 = b.scrollLeft; vx = 0; });
    addEventListener("pointermove", (e) => { if (x0 === null) return; if (Math.abs(e.clientX - x0) > 4) b.classList.add("tire"); b.scrollLeft = s0 - (e.clientX - x0); const dt = e.timeStamp - ta; if (dt > 0) vx = mix(vx, (e.clientX - xa) / dt, 0.4); xa = e.clientX; ta = e.timeStamp; }, { passive: true });
    addEventListener("pointerup", () => { if (x0 === null) return; x0 = null; let v = -vx * 16; const roule = () => { v *= 0.95; b.scrollLeft += v; if (Math.abs(v) > 0.4) id = requestAnimationFrame(roule); else b.classList.remove("tire"); }; roule(); });
    b.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); b.scrollBy({ left: d * b.clientWidth * 0.5, behavior: F.calme ? "auto" : "smooth" }); } });
    return s;
  }

  /* ---------- Le déclic (accueil) : la photo se fait sous vos yeux ----------
     Au défilement, à la vitesse du doigt : de la lumière floue, puis un détail net qui flotte,
     puis l'instant s'ouvre derrière lui, et les couleurs montent. */
  const FAIRE = {
    particuliers: {
      n: "feuille", alt: "Une jeune femme tient une feuille d'érable dorée devant son visage, dans une allée d'automne", plan: 0.97,
      boite: [0.385, 0.315, 0.725, 0.565], pivot: [0.25, 0.688], recadre: [0.236, 0.268, 0.5], ech: 1.46, seule: { pc: 0.68, tel: 0.88, x: 0.64, y: 0.5 },
      debut: [16, -34, -34], courbe: [0.3, -0.2], onde: 1, ombre: 1, mots: (t) => ["D'abord, la lumière.", "Puis un détail.", t["3"], "Et les couleurs, avec soin."],
    },
    commerces: {
      n: "barbier", alt: "Le barbier dans son salon, les mains posées sur la tête d'un client", plan: 0.16,
      boite: [0.20023, 0.13, 0.87478, 0.5], pivot: [0.5, 1], recadre: [0.06, 0.3, 0.8], ech: 1, seule: { pc: 0.9, tel: 1.24, x: 0.655, y: 0.55 }, bas: [0.56, 0.98],
      debut: [0, -16, 0], courbe: [0, 0], onde: 0, ombre: 0, mots: (t) => ["D'abord, la lumière.", "Puis vous.", t["3"], "Et on ne voit plus que vous."],
    },
  };
  function photoSeFait(t) {
    const q = FAIRE[F.univers()], mots = q.mots(t), R = 1.5, s = document.createElement("section"); s.className = "faire"; s.id = "declic";
    s.innerHTML = `<div class="faire-scene"><canvas class="toile" role="img" aria-label="${F.h(q.alt)}"></canvas>
      <div class="af" aria-hidden="true"><svg viewBox="0 0 90 90"><path/></svg></div>
      <div class="faire-dit"><h2 class="t-xl point">Le déclic.</h2></div>
      <div class="faire-mots"><div class="etapes" aria-hidden="true">${mots.map(() => "<i></i>").join("")}</div>${mots.map((m) => `<p class="t-m">${F.t(m)}</p>`).join("")}</div></div>`;
    const sc = $(".faire-scene", s), toile = $(".toile", s), af = $(".af", s), ps = $$(".faire-mots p", s), es = $$(".etapes i", s);
    const part = (x, a, b) => borne((x - a) / (b - a)), doux = (x) => x * x * (3 - 2 * x), V = window.Volante;
    let obj, vol, G, p = -1, but = 0, vis = false, id = 0, avant = 0, etape = -1, fige = 0, lents = 0, dernier = performance.now();
    const mx = new F.Ressort(() => {}, { raideur: 60, frein: 13, precision: 0.002 }), my = new F.Ressort(() => {}, { raideur: 60, frein: 13, precision: 0.002 }), elan = new F.Ressort(() => {}, { raideur: 46, frein: 7.5, precision: 0.01 });

    // l'œil : tout ce qui dépend de la taille de l'écran
    function mesurer() {
      const L = sc.clientWidth, H = sc.clientHeight, large = L / H > 1.05, k = q.seule;
      // sur téléphone et tablette debout, tout tient entre le titre et la légende
      const dit = $(".faire-dit", s), leg = $(".faire-mots", s), haut = dit.offsetTop + dit.offsetHeight + 16, bas = leg.getBoundingClientRect().top - sc.getBoundingClientRect().top - 20, Z = Math.max(200, bas - haut), rv = vol ? vol.h / vol.l : 1;
      const Hu = H - (large && F.tel() ? 78 : 0);      // téléphone couché : la barre du bas prend sa place
      const wS = large ? Math.min(Hu * k.pc, L * 0.5) : Math.min(L * k.tel, (Z * 1.02) / rv), S = { dim: [wS, wS * rv], c: large ? [L * k.x, Hu * k.y] : [L * 0.5, haut + Z / 2] };
      const h = large ? Math.min(Hu * 0.74, (L * 0.42) / 0.8) : Math.min(Z * (q.bas ? 0.84 : 0.94), (L * 0.76) / 0.8), w = h * 0.8, y = large ? Hu * 0.5 - h / 2 + (q.bas ? h * 0.07 : 0) : haut + (Z - h) * (q.bas ? 1 : 0.6);
      const wp = w / q.recadre[2], hp = wp * R, [a, b, d, e] = q.boite, pv = [a + q.pivot[0] * (d - a), b + q.pivot[1] * (e - b)];
      const deb = (pv[0] - q.recadre[0]) * wp + (1 - q.pivot[0]) * (d - a) * wp * q.ech - w, x = large ? L * 0.645 - w / 2 : Math.min((L - w) / 2, L - 14 - w - deb);     // ce qui sort du cadre reste à l'écran
      G = { L, H, large, S, C: [x, y, w, h], wp, hp, pv, fin: [x + (pv[0] - q.recadre[0]) * wp, y + (pv[1] - q.recadre[1]) * hp], dimF: [(d - a) * wp * q.ech, (e - b) * hp * q.ech], coin: borne(w * 0.055, 18, 34) };
    }
    const fond = () => (getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g) || [237, 237, 240]).slice(0, 3).map((v) => v / 255);
    const viser = (x, y, w, k, o, fait) => { af.style.opacity = o; if (o < 0.01) return; af.style.width = w + "px"; af.style.height = k + "px"; af.style.margin = `${-k / 2}px 0 0 ${-w / 2}px`; af.style.transform = `translate3d(${x}px, ${y}px, 0)`; af.classList.toggle("fait", fait); const r = 26, z = 46; $("svg", af).setAttribute("viewBox", `0 0 ${w} ${k}`); $("path", af).setAttribute("d", `M0 ${z}V${r}A${r} ${r} 0 0 1 ${r} 0H${z}M${w - z} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${z}M${w} ${k - z}V${k - r}A${r} ${r} 0 0 1 ${w - r} ${k}H${w - z}M${z} ${k}H${r}A${r} ${r} 0 0 1 0 ${k - r}V${k - z}`); };

    function peindre(temps) {
      const net = doux(part(p, 0.03, 0.27)), ouvre = c.traverse(part(p, 0.45, 0.72)), coul = part(p, 0.73, 0.92), clic = Math.sin(part(p, 0.69, 0.76) * Math.PI), seul = 1 - ouvre, { S, C, L, H } = G;
      // le sujet détaché
      const rot = q.debut.map((v) => v * (1 - doux(part(p, 0.02, 0.38)))), libre = mix(1, q.onde ? 0.45 : 0, ouvre);
      rot[0] += (-my.x * 9 + Math.sin(temps * 0.9) * 2.2 * q.onde * seul) * libre; rot[1] += (mx.x * 13 + Math.sin(temps * 0.7 + 1) * 3.4 * q.onde * seul) * libre; rot[2] += (elan.x + Math.sin(temps * 0.55) * 1.6 * q.onde * seul) * libre;
      const dim = [mix(S.dim[0] * mix(1.16, 1, net), G.dimF[0], ouvre), mix(S.dim[1] * mix(1.16, 1, net), G.dimF[1], ouvre)], cen = V.decalage([0.5, 0.5], q.pivot, dim, rot);
      const pos = [mix(S.c[0] - cen[0] + mx.x * 12, G.fin[0], ouvre), mix(S.c[1] - cen[1] + my.x * 10 + Math.sin(temps * 0.8) * 7 * q.onde, G.fin[1], ouvre)];
      // la photo, attachée au sujet : elle s'ouvre derrière lui
      const z = mix(1.1, 1, ouvre), wp = G.wp * z, hp = G.hp * z, cx = pos[0] + cen[0], cy = pos[1] + cen[1];
      const carte = q.bas ? [C[0], mix(C[1] + C[3], C[1], ouvre), C[2], C[3] * ouvre] : [mix(cx, C[0], ouvre), mix(cy, C[1], ouvre), C[2] * ouvre, C[3] * ouvre], coin = Math.min(G.coin, carte[2] / 2, carte[3] / 2);
      const fx = (carte[0] + carte[2] / 2) / L, fy = (carte[1] + carte[3] * 0.4) / H, loin = Math.hypot(carte[2] / H, carte[3] / H) * 0.62;
      Object.assign(obj.etat, { fond: fond(), carte, coin, place: [pos[0] - G.pv[0] * wp, pos[1] - G.pv[1] * hp, wp, hp], voile: 0, ouv: 0, brut: ouvre > 0 && coul < 1 ? 1 : 0, front: mix(-0.08, loin + 0.36, coul), foyer: [q.bas ? fx : cx / L, q.bas ? fy : cy / H], expo: 1 + clic * 0.55, ombre: [0.1, 0.1, 0, 0] });
      obj.dessiner();
      const flou = (1 - net) * S.dim[0] * 0.24;
      vol.dessiner({ pos, dim, pivot: q.pivot, tourne: rot, courbe: q.courbe.map((v) => v * mix(1, 0.34, net) * mix(1, 0.12, ouvre)), onde: q.onde * mix(1, 0.2, ouvre), temps, flou, alpha: 1, lum: 1 + (1 - net) * 0.5 + clic * 0.25, blanc: (1 - net) * 0.62, ombrage: q.onde * net, bas: q.bas,
        ombre: q.ombre ? { x: mix(26, 12, ouvre), y: mix(64, 24, ouvre), k: mix(0.98, 1, ouvre), flou: mix(54, 20, ouvre), force: net * mix(0.2, 0.42, ouvre) } : null, halo: { flou: S.dim[0] * 0.4, force: (1 - net) * 0.5 } }, obj.dpr);
      const kf = doux(part(p, 0.1, 0.25)), t0 = Math.min(dim[0], dim[1]) * (q.bas ? 0.62 : 0.98); viser(cx, q.bas ? cy - dim[1] * 0.16 : cy, t0 * mix(1.16, 1, kf), t0 * mix(1.16, 1, kf), part(p, 0.13, 0.19) * (1 - part(p, 0.4, 0.45)), p > 0.265);
      const n = p < 0.17 ? 0 : p < 0.47 ? 1 : p < 0.74 ? 2 : 3; if (n !== etape && !F.calme) { etape = n; ps.forEach((x, i) => { x.classList.toggle("la", i === n); x.classList.toggle("passe", i < n); }); }
      [[0, 0.17], [0.17, 0.47], [0.47, 0.74], [0.74, 0.97]].forEach(([a, b], i) => es[i].style.setProperty("--k", part(p, a, b).toFixed(3)));
    }
    function tour(now) {
      id = 0; if (!vis || !obj) return; const dt = Math.min(0.05, (now - avant) / 1000 || 0.016); if (avant && now - avant > 46 && now - avant < 400 && ++lents === 12) obj.alleger(); avant = now;
      const r = s.getBoundingClientRect(), b = borne(-r.top / Math.max(1, r.height - G.H)); if (Math.abs(b - but) > 1e-4) { elan.vers(borne((b - but) / dt * 9, -13, 13)); dernier = now; } else elan.vers(0); but = b;
      p = p < 0 ? but : p + (but - p) * (1 - Math.exp(-dt * 11)); if (Math.abs(p - but) < 2e-4) p = but;
      const actif = now - dernier < 9000; fige = borne(fige + (actif ? dt * 1.6 : -dt * 0.9)); temps += dt * fige; peindre(temps);
      if (actif || fige > 0.01) id = requestAnimationFrame(tour); else avant = 0;
    }
    let temps = 2; const reveiller = () => { dernier = performance.now(); if (vis && obj && !F.calme) id ||= requestAnimationFrame(tour); };

    // sans carte graphique, ou mouvements réduits : la photo finie, posée
    const poser = () => { s.classList.add("posee"); ps.forEach((x) => x.classList.add("la")); };
    const secours = () => { poser(); const [a, b, d] = q.boite, [x, y, w] = q.recadre, hh = w / 0.8 / R, P = (v, o, l) => ((v - o) / l) * 100; toile.outerHTML = `<div class="faire-secours" role="img" aria-label="${F.h(q.alt)}"><div><img src="photos/${q.n}.webp" alt="" style="width:${100 / w}%;left:${-x / w * 100}%;top:${-y / hh * 100}%"></div>${q.bas ? `<div class="av-boite"><img class="av" src="photos/${q.n}-avant.webp" alt="" style="left:${P(a, x, w)}%;top:${P(b, y, hh)}%;width:${(d - a) / w * 100}%"></div>` : ""}</div>`; };
    if (F.calme) poser();
    const io = new IntersectionObserver(async (l) => {
      vis = l[l.length - 1].isIntersecting; if (!vis) { avant = 0; return; }
      if (obj === undefined) {
        obj = null;
        try {
          const o = new window.Objectif(toile, { taps: 40, dprMax: 2, grain: 0.008 }), v = new V(o.gl);
          const [f] = await Promise.all([o.preparer({ cle: q.n, photo: `photos/${q.n}.webp`, prof: `photos/${q.n}-prof.webp` }), v.charger(`photos/${q.n}-avant.webp`)]);
          vol = v; o.direct = true; o.montrer(f); obj = o; mesurer(); o.siPerdu = secours; if (F.calme) { p = 1; peindre(2); }
        } catch (e) { secours(); return; }
      }
      reveiller();
    }, { rootMargin: "70% 0px" }); io.observe(s);
    const ro = new ResizeObserver(() => { if (!obj) return; mesurer(); if (F.calme) peindre(2); else reveiller(); }); ro.observe(sc);
    const surDefil = () => reveiller(), surSouris = (e) => { if (e.pointerType !== "mouse" || !vis || !G) return; mx.vers(borne(e.clientX / G.L * 2 - 1, -1, 1)); my.vers(borne(e.clientY / G.H * 2 - 1, -1, 1)); reveiller(); };
    addEventListener("scroll", surDefil, { passive: true }); addEventListener("pointermove", surSouris, { passive: true });
    const mo = new MutationObserver(() => { const f = performance.now() + 700, suivre = () => { if (obj && vis) { if (F.calme || !id) peindre(temps); if (performance.now() < f) requestAnimationFrame(suivre); } }; suivre(); }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-lumiere"] });
    nettoyer.push(() => { io.disconnect(); ro.disconnect(); mo.disconnect(); cancelAnimationFrame(id); vis = false; removeEventListener("scroll", surDefil); removeEventListener("pointermove", surSouris); obj?.gl.getExtension("WEBGL_lose_context")?.loseContext(); });
    return s;
  }

  /* ---------- Après : votre galerie, et ce que vous recevez ---------- */
  const details = (p, n) => `<ul class="details">${n.map((i) => p.recevez[i]).map((r, i) => `<li class="monte" style="--retard:${i * 90}ms"><p class="t-m">${F.t(r.titre)}</p><p>${F.t(r.texte)}</p></li>`).join("")}</ul>`;
  function galerie(t, colonnes, recu, dims) {
    const s = document.createElement("section"); s.className = "temps galerie-demo grille"; s.id = "galerie"; let n = 0;
    s.innerHTML = `<div class="intro"><p class="num">Après</p><h2 class="t-xl point">${F.t(t.titre4)}</h2><p class="corps monte">${F.t(t["4"])} Essayez : touchez un cœur.</p><p class="compte" aria-live="polite"><b>0</b><span>coup de cœur</span></p></div>
      <div class="planche">${colonnes.map((col) => `<div class="col">${col.map((p) => `<div class="vignette rideau" style="aspect-ratio:${ratio(dims, p)}">${F.image(p, "", { sizes: "(max-width: 899px) 50vw, 25vw" })}${F.coeur(++n)}</div>`).join("")}</div>`).join("")}</div>${recu}`;
    const b = $(".compte b", s), l = $(".compte span", s); F.surCoeur($(".planche", s), (k) => { b.textContent = k; l.textContent = k > 1 ? "coups de cœur" : "coup de cœur"; if (!F.calme) b.animate([{ transform: "translateY(.28em)", filter: "blur(6px)", opacity: 0.2 }, { transform: "none", filter: "blur(0)", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" }); });
    return s;
  }

  /* ---------- Après (commerces) : une photo, quatre formats ---------- */
  function formats(t, recu) {
    const FO = [{ v: "google", t: "Google", r: 4 / 3 }, { v: "insta", t: "Instagram", r: 4 / 5 }, { v: "site", t: "Votre site", r: 16 / 9 }, { v: "affiche", t: "Affiche", r: 1 / 1.414 }];
    const s = document.createElement("section"); s.className = "temps galerie-demo grille"; s.id = "galerie";
    s.innerHTML = `<div class="intro"><p class="num">Après</p><h2 class="t-xl point">${F.t(t.titre4)}</h2><p class="corps monte">${F.t(t["4"])}</p></div><div class="formats"><div class="formats-scene"><div class="formats-cadre">${F.image("images/commerces/salon-vue-ensemble.jpg", "Le salon de barbier, recadré selon le support", { sizes: "(max-width: 899px) 92vw, 46vw" })}</div></div><div></div></div>${recu}`;
    const sc = $(".formats-scene", s), cd = $(".formats-cadre", s); let r = FO[0].r;
    const poser = () => { const L = sc.clientWidth * 0.84, H = sc.clientHeight * 0.84, w = Math.min(L, H * r); cd.style.setProperty("--l", w + "px"); cd.style.setProperty("--h", w / r + "px"); };
    F.onglets($(".formats > div:last-child", s), FO, "google", (v) => { r = FO.find((f) => f.v === v).r; poser(); }); const ro = new ResizeObserver(poser); ro.observe(sc); nettoyer.push(() => ro.disconnect()); return s;
  }

  /* ---------- Ce que montre chaque projet : peu de photos, bien choisies ---------- */
  const RECIT = {
    mariage: {
      avant: "lumiere", fin: "Le meilleur moment pour vos photos de couple.",
      photos: [["images/mariages/preparatifs-boutons-manchette.jpg", "Le marié ajuste ses boutons de manchette devant ses témoins"], ["images/mariages/baiser-renverse.jpg", "Le marié renverse la mariée pour un baiser à la fin de la cérémonie"], ["images/mariages/baiser-cortege.jpg", "Baiser des mariés pendant que le cortège passe devant eux"], ["images/mariages/maries-course-jardin.jpg", "Les mariés courent dans un jardin, la robe de la mariée au vent"], ["images/mariages/premiere-danse-tournoiement.jpg", "La mariée tourne pendant la première danse, devant les invités"]],
      galerie: [["images/portfolio/couples/img4.jpg", "images/mariages/maries-chien.jpg"], ["images/mariages/maries-ponton-noir-et-blanc.jpg", "images/mariages/premiere-danse-enlaces.jpg"]], recu: [3, 2, 4],
    },
    seance: {
      avant: "lumiere", fin: "Le meilleur moment pour votre séance.", titre: "Un moment sans pression.", texte: "Je vous guide, on rit, les photos viennent toutes seules.",
      photos: [["images/portfolio/portraits/img3.jpg", "Deux amies assises sur un muret de briques"], ["labo:feuille-petit|800", "Une feuille d'érable tenue devant le visage, en lumière d'automne"], ["images/portfolio/portraits/img1.jpg", "Un jeune homme assis devant sa voiture bleue, dans un sous-bois"], ["images/portfolio/portraits/img4.jpg", "Portrait d'un homme en manteau, dans l'ombre"]],
      galerie: [["images/portfolio/portraits/img3.jpg", "images/portfolio/portraits/img2.jpg"], ["labo:saut|800|1400", "images/portfolio/portraits/img1.jpg"]], recu: [3, 2, 4],
    },
    evenement: {
      titre: "Discret, au bon moment.", texte: "Je capte l'ambiance sans déranger vos invités.",
      photos: [["images/mariages/premiere-danse-etincelles.jpg", "Première danse entre deux fontaines d'étincelles"], ["images/mariages/sortie-confettis.jpg", "Sortie sous les confettis, au milieu des invités"], ["images/portfolio/evenements/img2.jpg", "Un cortège d'invités avance en riant"], ["images/portfolio/evenements/img3.jpg", "Une danse au milieu des invités"]],
      galerie: [["images/mariages/bouquets-leves.jpg", "images/mariages/gateau-lumiere.jpg"], ["images/mariages/selfie-temoins.jpg", "images/mariages/premiere-danse-tournoiement.jpg"]], recu: [3, 1, 4],
    },
    "photos-commerce": {
      avant: "liste",
      photos: [["images/commerces/barbier-sourire-client.jpg", "Le barbier sourit en taillant la barbe d'un client"], ["images/commerces/coupe-ciseaux.jpg", "Coupe aux ciseaux, en gros plan"], ["images/portfolio/entreprises/img3.jpg", "Manutention d'un bloc de béton en entrepôt"], ["images/commerces/outils-miroir.jpg", "Les outils du barbier devant un miroir"], ["images/commerces/serviette-chaude.jpg", "Le barbier pose une serviette chaude sur un client"]], recu: [2, 4, 5],
    },
  };
  const vider = () => { nettoyer.forEach((f) => f()); nettoyer = []; };
  const montrerScenes = (z, l) => { z.replaceChildren(...l); F.reveler(z); $$(".cta", z).forEach(F.magnetique); F.tons?.(); };

  /** Accueil : la scène du déclic, et rien d'autre. */
  F.declic = async (z) => { const d = await F.lire("accueil.json"); vider(); montrerScenes(z, [photoSeFait(d.textes[F.univers()])]); };
  /** Page d'un projet : avant, pendant, après. vers(date) : l'adresse du formulaire, avec la formule choisie. */
  F.recit = async (z, p, vers) => {
    const q = RECIT[p.id]; if (!q) return; const [d, dims] = await Promise.all([F.lire("accueil.json"), F.dims()]), t = d.textes[p.univers], recu = details(p, q.recu); vider();
    montrerScenes(z, [q.avant === "liste" ? listePhotos(t["1"]) : q.avant ? lumiereDate(t["1"], vers, q.fin) : null, bande(q.titre || t.titre2, q.texte || t["2"], q.photos, dims), p.univers === "commerces" ? formats(t, recu) : galerie(t, q.galerie, recu, dims)].filter(Boolean));
  };

  /* ---------- À vous : le cadre cherche, trouve Nicolas, puis le bouton ---------- */
  F.fin = (s) => {
    const af = $(".af", s), b = $(".cta", s), qui = $(".portrait-rond", s); if (F.calme) return; af.style.opacity = 1; let ici = false, id, vert, tenu = false, l = 120, h = 120;
    const pose = () => { af.style.transform = `translate3d(${x.x}px, ${y.x}px, 0)`; }, x = new F.Ressort(pose, { raideur: 55, frein: 12, precision: 0.1 }), y = new F.Ressort(pose, { raideur: 55, frein: 12, precision: 0.1 });
    const taille = (w, k) => { l = w; h = k; af.style.width = w + "px"; af.style.height = k + "px"; af.style.margin = `${-k / 2}px 0 0 ${-w / 2}px`; $("svg", af).setAttribute("viewBox", `0 0 ${w} ${k}`); const r = Math.min(k / 2.05, w > k * 1.6 ? k / 2.05 : 22), e = r + 6, m = Math.min(e, k / 2 - 3); $("path", af).setAttribute("d", `M0 ${m}V${r}A${r} ${r} 0 0 1 ${r} 0H${e}M${w - e} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${m}M${w} ${k - m}V${k - r}A${r} ${r} 0 0 1 ${w - r} ${k}H${w - e}M${e} ${k}H${r}A${r} ${r} 0 0 1 0 ${k - r}V${k - m}`); };
    taille(120, 120); let tour = 0; const z0 = () => s.getBoundingClientRect().top, r0 = () => qui.getBoundingClientRect().top - z0(), r1 = () => $(".petit", s).getBoundingClientRect().bottom - z0();   // il cherche au-dessus et en dessous des textes
    const chercher = () => { clearTimeout(id); if (!ici || tenu) return; tour++; if (tour % 3 === 2) { viser(tour % 6 === 2 ? qui : b); id = setTimeout(() => { lacher(); }, 2100); return; } const L = s.clientWidth, H = s.clientHeight; af.classList.remove("fait"); const g = 90 + Math.random() * 80; taille(g, g); x.vers(L * (0.16 + Math.random() * 0.68)); y.vers(tour % 2 ? r0() * 0.5 : H - (H - r1()) * 0.42); id = setTimeout(chercher, 900 + Math.random() * 500); };
    const viser = (e) => { const r = e.getBoundingClientRect(), z = s.getBoundingClientRect(); taille(r.width + 36, r.height + 36); x.vers(r.left - z.left + r.width / 2); y.vers(r.top - z.top + r.height / 2); clearTimeout(vert); vert = setTimeout(() => af.classList.add("fait"), 420); };
    const lacher = () => { clearTimeout(vert); af.classList.remove("fait"); tenu = false; chercher(); };
    [b, qui].forEach((e) => { const tenir = () => { tenu = true; clearTimeout(id); viser(e); }; e.addEventListener("pointerenter", tenir); e.addEventListener("focus", tenir); e.addEventListener("pointerleave", lacher); e.addEventListener("blur", lacher); });
    x.poser(s.clientWidth * 0.2); y.poser(s.clientHeight * 0.3);
    new IntersectionObserver((es) => { ici = es[es.length - 1].isIntersecting; if (ici) chercher(); else clearTimeout(id); }, { threshold: 0.2 }).observe(s);
  };
})();
