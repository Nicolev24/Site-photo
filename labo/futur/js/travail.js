/* ============================================================
   MON TRAVAIL — une planche contact qu'on zoome.
   Rangées alignées (bords droits partout, rien de recoupé).
   Le curseur (ou deux doigts) change la taille des photos :
   toutes glissent vers leur nouvelle place.
   ============================================================ */
(function () {
  "use strict";
  const F = window.F, { $, $$, borne } = F;
  const PLUS = [
    { image: "labo:feuille-petit", alt: "Une feuille d'érable tenue devant le visage, en lumière d'automne", g: "seances" }, { image: "labo:saut", alt: "Une jeune femme saute sous un arbre doré, à contre-jour", g: "seances" },
    { image: "images/portfolio/portraits/img1.jpg", alt: "Un jeune homme assis devant sa voiture bleue, dans un sous-bois", g: "seances" }, { image: "images/portfolio/portraits/img2.jpg", alt: "Portrait d'un garçon devant un mur de pierre, en noir et blanc", g: "seances" }, { image: "images/portfolio/portraits/img4.jpg", alt: "Portrait d'un homme en manteau, dans l'ombre", g: "seances" },
    { image: "images/mariages/baiser-pont-chateau.jpg", alt: "Les mariés s'embrassent sur le pont d'un château", g: "mariages" }, { image: "images/mariages/photo-instantanee.jpg", alt: "Les mariés montrent une photo instantanée d'eux-mêmes", g: "mariages" }, { image: "images/portfolio/evenements/img4.jpg", alt: "Les mariés marchent main dans la main dans une allée d'arbres", g: "mariages" },
    { image: "labo:casques", alt: "Casques de chantier et livres posés sur une table", g: "entreprises" }, { image: "labo:casque", alt: "Un casque blanc net au premier plan, l'équipe floue derrière", g: "entreprises" },
    { image: "images/commerces/salon-vue-ensemble.jpg", alt: "Vue d'ensemble du salon de barbier, sous ses néons hexagonaux", g: "commerces" }, { image: "images/commerces/barbier-portrait-miroir.jpg", alt: "Portrait du barbier dans son salon, reflété dans le miroir", g: "commerces" }, { image: "images/commerces/outils-miroir.jpg", alt: "Les outils du barbier posés devant un miroir doré", g: "commerces" },
  ];
  const genre = (s) => (/commerces|uploads/.test(s) ? "commerces" : /entreprises/.test(s) ? "entreprises" : /portraits/.test(s) ? "seances" : "mariages");
  const FILTRES = [{ v: "tout", t: "Tout" }, { v: "mariages", t: "Mariages" }, { v: "seances", t: "Séances" }, { v: "commerces", t: "Commerces" }, { v: "entreprises", t: "Entreprises" }];
  let photos = [], dims = {}, filtre = "tout", niveau = 2, dernier = new Map();
  const zone = $("#planche");

  const hauteur = () => { const l = zone.clientWidth; return (l < 600 ? [62, 118, 232, 9999] : l < 900 ? [84, 150, 270, 520] : [104, 190, 340, 620])[niveau]; };
  function ranger(liste) {
    const L = zone.clientWidth, e = L < 600 ? 3 : niveau < 1 ? 4 : 8, h0 = hauteur(), R = []; let r = [], somme = 0;
    const pose = (h) => { R.push({ r, h }); r = []; somme = 0; };
    liste.forEach((p) => { r.push(p); somme += p.r; const h = (L - e * (r.length - 1)) / somme; if (h <= h0 * 1.12) pose(h); });
    if (r.length) { const h = (L - e * (r.length - 1)) / somme; pose(h > h0 * 1.55 ? h0 : h); }
    let y = 0; const places = new Map();
    R.forEach(({ r, h }) => { const l = r.reduce((s, p) => s + p.r * h, 0) + e * (r.length - 1); let x = l < L - 2 ? (L - l) / 2 : 0; r.forEach((p) => { places.set(p, [x, y, p.r * h, h]); x += p.r * h + e; }); y += h + e; });
    return { places, H: Math.max(0, y - e) };
  }
  function poser(anime = true) {
    const liste = photos.filter((p) => filtre === "tout" || p.g === filtre), { places, H } = ranger(liste); zone.style.height = H + "px"; const haut = zone.getBoundingClientRect().top;
    photos.forEach((p) => {
      const n = places.get(p), a = dernier.get(p), t = p.el;
      if (!n) { if (!t.classList.contains("sortie")) { t.classList.add("sortie"); if (anime && a && !F.calme) t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200 }); } dernier.delete(p); return; }
      t.classList.remove("sortie"); const [x, y, l, h] = n; t.style.width = l + "px"; t.style.height = h + "px"; t.style.transform = `translate3d(${x}px, ${y}px, 0)`; $("img", t).sizes = Math.ceil(l) + "px";
      const visible = haut + y < innerHeight * 1.4 && haut + y + h > -innerHeight * 0.4 || (a && haut + a[1] < innerHeight * 1.4 && haut + a[1] + a[3] > -innerHeight * 0.4);
      if (anime && !F.calme && visible) t.animate(a ? [{ transform: `translate3d(${a[0]}px, ${a[1]}px, 0) scale(${a[2] / l})` }, { transform: `translate3d(${x}px, ${y}px, 0)` }] : [{ opacity: 0, transform: `translate3d(${x}px, ${y}px, 0) scale(.9)` }, { opacity: 1, transform: `translate3d(${x}px, ${y}px, 0)` }], { duration: 720, easing: "cubic-bezier(.2,.9,.2,1)" });
      dernier.set(p, n);
    });
  }
  const focale = $("#focale");
  const zoomer = (n) => {
    n = borne(n, 0, 3); if (n === niveau) return;
    // on garde sous les yeux la photo du milieu
    const m = innerHeight / 2, rep = photos.find((p) => { const a = dernier.get(p); if (!a) return false; const y = zone.getBoundingClientRect().top + a[1]; return y + a[3] > m * 0.6 && y < m * 1.4; }), av = rep && zone.getBoundingClientRect().top + dernier.get(rep)[1];
    niveau = n; focale.value = n; const anc = new Map(dernier); poser(false);
    if (rep) { const d = zone.getBoundingClientRect().top + dernier.get(rep)[1] - av; if (scrollY + d > 0 && scrollY > 60) { scrollBy({ top: d, behavior: "instant" }); anc.forEach((v, k) => anc.set(k, [v[0], v[1] + d, v[2], v[3]])); } }
    if (!F.calme) { const h = zone.getBoundingClientRect().top; photos.forEach((p) => { const a = anc.get(p), b = dernier.get(p); if (!a || !b) return; const v = (y, k) => h + y < innerHeight * 1.3 && h + y + k > -innerHeight * 0.3; if (v(a[1], a[3]) || v(b[1], b[3])) p.el.animate([{ transform: `translate3d(${a[0]}px, ${a[1]}px, 0) scale(${a[2] / b[2]})` }, { transform: `translate3d(${b[0]}px, ${b[1]}px, 0)` }], { duration: 760, easing: "cubic-bezier(.2,.9,.2,1)" }); }); }
  };

  /* ---------- La photo en grand : elle part de sa case et y retourne ---------- */
  const L = $("#loupe"), im = $("img", L), scene = $(".loupe-scene", L), leg = $("p", L); let cour = null, ferme = false;
  const url = (p, w) => (p.image.startsWith("labo:") ? $("img", p.el).currentSrc || $("img", p.el).src : `../../${p.image.replace("images/", "images/tailles/").replace(/\.\w+$/, "")}-${w}.webp`);
  const place = (p) => { const s = scene.getBoundingClientRect(), k = Math.min(s.width / p.r, s.height), l = k * p.r; return [(s.width - l) / 2, (s.height - k) / 2, l, k]; };
  const montrer = (p, de) => {
    cour = p; const [x, y, l, h] = place(p), t = $("img", p.el); im.src = t.currentSrc || t.src; im.alt = p.alt; im.style.width = l + "px"; im.style.height = h + "px"; im.style.transform = `translate3d(${x}px, ${y}px, 0)`; leg.textContent = F.fr(p.alt);
    const g = new Image(); g.onload = () => { if (cour === p) im.src = g.src; }; if (!p.image.startsWith("labo:")) g.src = url(p, p.image.includes("portfolio") ? 800 : 1200);
    if (F.calme || !de) return; const s = scene.getBoundingClientRect();
    im.animate([{ transform: `translate3d(${de[0] - s.left}px, ${de[1] - s.top}px, 0) scale(${de[2] / l})`, opacity: de[3] ?? 1 }, { transform: `translate3d(${x}px, ${y}px, 0)`, opacity: 1 }], { duration: 560, easing: "cubic-bezier(.2,.9,.2,1)" });
  };
  const ouvrir = (p) => { const r = p.el.getBoundingClientRect(); L.showModal(); document.documentElement.style.overflow = "hidden"; montrer(p, [r.left, r.top, r.width]); requestAnimationFrame(() => L.classList.add("vue")); p.el.style.visibility = "hidden"; };
  const fermer = () => {
    if (!cour || ferme) return; ferme = true; const p = cour; L.classList.remove("vue"); const r = p.el.getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight - 60) { p.el.scrollIntoView({ block: "center", behavior: "instant" }); }
    const q = p.el.getBoundingClientRect(), s = scene.getBoundingClientRect(), [, , l] = place(p), fin = () => { photos.forEach((x) => (x.el.style.visibility = "")); L.close(); document.documentElement.style.overflow = ""; cour = null; ferme = false; p.el.focus({ preventScroll: true }); };
    if (F.calme) return fin(); im.animate([{ transform: im.style.transform }, { transform: `translate3d(${q.left - s.left}px, ${q.top - s.top}px, 0) scale(${q.width / l})` }], { duration: 420, easing: "cubic-bezier(.3,.8,.2,1)", fill: "forwards" }).finished.then((a) => { fin(); a.cancel(); });
  };
  const aller = (s) => { const v = photos.filter((p) => dernier.has(p)), p = v[(v.indexOf(cour) + s + v.length) % v.length], r = scene.getBoundingClientRect(), [x, y, l] = place(p); photos.forEach((q) => (q.el.style.visibility = q === p ? "hidden" : "")); montrer(p, [r.left + x + s * Math.min(140, innerWidth * 0.2), r.top + y, l, 0]); };
  $(".fermer", L).addEventListener("click", fermer); $(".suiv", L).addEventListener("click", () => aller(1)); $(".prec", L).addEventListener("click", () => aller(-1)); L.addEventListener("cancel", (e) => { e.preventDefault(); fermer(); });
  L.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") aller(1); if (e.key === "ArrowLeft") aller(-1); });
  // au doigt : gauche / droite pour changer, vers le bas pour fermer ; la photo suit le doigt
  let d0 = null; scene.addEventListener("pointerdown", (e) => { d0 = [e.clientX, e.clientY]; scene.setPointerCapture(e.pointerId); });
  scene.addEventListener("pointermove", (e) => { if (!d0) return; const [x, y] = place(cour), dx = e.clientX - d0[0], dy = e.clientY - d0[1]; im.style.transform = Math.abs(dx) > Math.abs(dy) ? `translate3d(${x + dx}px, ${y}px, 0)` : `translate3d(${x}px, ${y + dy}px, 0) scale(${1 - borne(Math.abs(dy) / 1400, 0, 0.18)})`; });
  scene.addEventListener("pointerup", (e) => { if (!d0) return; const dx = e.clientX - d0[0], dy = e.clientY - d0[1]; d0 = null; if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return fermer(); if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy)) return aller(dx < 0 ? 1 : -1); if (Math.abs(dy) > 90) return fermer(); const [x, y] = place(cour); const a = im.style.transform; im.style.transform = `translate3d(${x}px, ${y}px, 0)`; if (!F.calme) im.animate([{ transform: a }, { transform: im.style.transform }], { duration: 380, easing: "cubic-bezier(.2,.9,.2,1)" }); });

  (async () => {
    F.charpente();
    const [t, d] = await Promise.all([F.lire("pages/travail.json"), fetch("photos/dimensions.json").then((r) => r.json())]); dims = d; const vus = new Set();
    t.sections.forEach((s) => (s.data.photos || []).forEach((p) => { if (!vus.has(p.image)) { vus.add(p.image); photos.push({ ...p, g: genre(p.image) }); } })); PLUS.forEach((p) => { if (!vus.has(p.image)) { vus.add(p.image); photos.push(p); } });
    // on mélange les genres régulièrement, ceux du visiteur d'abord
    const ordre = F.univers() === "commerces" ? ["commerces", "entreprises", "mariages", "seances"] : ["mariages", "seances", "mariages", "commerces", "mariages", "entreprises"], piles = {}; photos.forEach((p) => (piles[p.g] ||= []).push(p)); photos = []; let i = 0; while (Object.values(piles).some((x) => x.length)) { const x = piles[ordre[i++ % ordre.length]]; if (x?.length) photos.push(x.shift()); }
    photos.forEach((p, n) => { const [l, h] = dims[p.image] || [4, 5]; p.r = l / h; const b = document.createElement("button"); b.type = "button"; b.className = "tuile"; b.setAttribute("aria-label", `Agrandir : ${p.alt}`); b.innerHTML = F.image(p.image.startsWith("labo:") ? p.image + "|800" : p.image, "", { sizes: "340px", eager: n < 6 }); p.el = b; zone.append(b); const im = $("img", b), la = () => b.classList.add("la"); if (im.complete && im.naturalWidth) requestAnimationFrame(la); else im.addEventListener("load", la, { once: true }); b.addEventListener("click", () => ouvrir(p)); });
    niveau = F.tel() ? 2 : 2; focale.value = niveau; poser(false); new ResizeObserver(() => { if (zone.clientWidth !== zone._l) { zone._l = zone.clientWidth; poser(false); } }).observe(zone);
    const o = $("#filtres"); F.onglets(o, FILTRES, "tout", (v) => { filtre = v; if (scrollY > zone.offsetTop) scrollTo({ top: zone.offsetTop - 70, behavior: "instant" }); poser(true); $(`button[data-v="${v}"]`, o).scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); });
    $("#moins").addEventListener("click", () => zoomer(niveau - 1)); $("#plus").addEventListener("click", () => zoomer(niveau + 1)); focale.addEventListener("input", () => zoomer(+focale.value));
    // deux doigts, comme dans l'appli Photos
    let e0 = 0; const ecart = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); zone.addEventListener("touchstart", (e) => { if (e.touches.length === 2) e0 = ecart(e.touches); }, { passive: true });
    zone.addEventListener("touchmove", (e) => { if (e.touches.length !== 2 || !e0) return; e.preventDefault(); const k = ecart(e.touches) / e0; if (k > 1.28) { zoomer(niveau + 1); e0 = ecart(e.touches); } else if (k < 0.76) { zoomer(niveau - 1); e0 = ecart(e.touches); } }, { passive: false }); zone.addEventListener("touchend", () => (e0 = 0));
    const s = t.sections.find((x) => x.type === "ouverture" && x.tab === F.univers()); $("#intro").textContent = F.fr(s.data.text); $("#suite").innerHTML = F.cta("Voir les formules et tarifs", "tarifs.html"); F.magnetique($("#suite .cta")); $("#suite").previousElementSibling.textContent = F.fr("Ce style vous plaît ?");
    F.etiquette(zone, ".tuile", "Agrandir"); F.reveler(); await F.pied();
  })();
})();
