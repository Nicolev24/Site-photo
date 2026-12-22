/* ============================================================
   LE SITE — ce que toutes les pages partagent :
   contenus de l'admin (content/*.json), Particulier / Commerce,
   jour / nuit, en-tête, menu, pied de page, et les gestes.
   Chargé dans le <head> : le bon mode est posé avant l'affichage.
   ============================================================ */
(function () {
  "use strict";
  const F = (window.F = {});
  const H = document.documentElement;
  const RACINE = (F.racine = new URL("../../", document.currentScript.src).href);   // marche à toute profondeur (page 404 comprise)

  F.$ = (s, r = document) => r.querySelector(s);
  F.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  F.borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  F.mix = (a, b, t) => a + (b - a) * t;
  F.calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  F.souris = matchMedia("(hover: hover) and (pointer: fine)").matches;
  F.tel = () => innerWidth < 900;
  F.h = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /** Typographie française : apostrophes courbes, espaces insécables. */
  F.fr = (t) => String(t ?? "").replace(/'/g, "’").replace(/ ([:;?!»€])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/(\d) h (\d)/g, "$1\u00a0h\u00a0$2").replace(/(\d) (h\b|km\b|%|mn\b|min\b)/g, "$1\u00a0$2").replace(/(\d) (\d{3})/g, "$1\u00a0$2");
  F.t = (t) => F.h(F.fr(String(t ?? "").replace(/\*/g, "")));
  const FLECHE = '<svg viewBox="0 0 17 17" aria-hidden="true"><path d="M1.5 8.5h13M9.5 3l5.5 5.5L9.5 14"/></svg>';
  F.fleche = FLECHE;
  F.cta = (texte, href, classe = "") => `<a class="cta ${classe}" href="${href}"><span class="cta-t"><i>${F.t(texte)}</i></span><span class="cta-f">${FLECHE}${FLECHE}</span></a>`;

  /* ---------- Contenus (les mêmes fichiers que l'admin) ----------
     Dans l'aperçu de l'admin, la page est affichée dans un cadre : elle lit alors
     les brouillons pas encore publiés, posés par l'admin dans window.__brouillons. */
  F.apercu = (() => { try { return parent !== window && !!parent.__brouillons; } catch (e) { return false; } })();
  const memoire = {}; let PHOTOS = {};
  const charger = (f) => fetch(RACINE + "content/" + f, { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(f); return r.json(); });
  // les tailles qui existent pour chaque photo (fichier fait par le robot, voir outils/optimiser-images.mjs)
  const photos = charger("images.json").then((d) => (PHOTOS = d.images || {})).catch(() => {});
  F.lire = (f) => {
    const b = F.apercu && parent.__brouillons[f]; if (b) return photos.then(() => JSON.parse(JSON.stringify(b)));
    return (memoire[f] ||= Promise.all([charger(f), photos]).then(([d]) => d));
  };

  /** Une photo du site : la bonne taille pour l'écran, et sa place réservée avant qu'elle arrive. */
  const base = (src) => RACINE + src.replace(/^images\//, "images/tailles/").replace(/\.\w+$/, ""), pleine = (src) => (/^(blob:|data:|https?:)/.test(src) ? src : RACINE + src);
  const tailles = (src) => { const m = PHOTOS[src], t = m ? m.tailles : [], j = t.map((w) => `${base(src)}-${w}.webp ${w}w`); if (j.length && t[t.length - 1] < 1200) j.push(`${pleine(src)} ${m.l}w`); return j.join(", "); };
  // au-delà de 2 points par pixel, l'œil ne voit plus la différence : un téléphone n'a pas à charger plus
  const dense = Math.min(1, 2.05 / (devicePixelRatio || 1)), places = (s) => (dense === 1 ? s : s.replace(/([\d.]+)vw/g, (_, n) => (n * dense).toFixed(1) + "vw").replace(/^([\d.]+)px$/, (_, n) => Math.round(n * dense) + "px"));
  F.image = (src, alt, { sizes = "100vw", position = "", eager = false } = {}) => {
    const j = tailles(src), t = PHOTOS[src]?.tailles || [];
    return `<img src="${t.length ? `${base(src)}-${t[Math.min(1, t.length - 1)]}.webp` : pleine(src)}"${j ? ` srcset="${j}" sizes="${places(sizes)}"` : ""} alt="${F.h(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${position ? ` style="object-position:${F.h(position)}"` : ""}${j ? ` onerror="this.onerror=null;this.removeAttribute('srcset');this.src='${pleine(src)}'"` : ""}>`;
  };
  /** Écrit par le robot dans le <head> de chaque page (outils/version-texte.mjs) : les contenus et la première photo partent tout de suite. */
  F.avance = ({ lire = [], photos: P = {}, tel = false }) => {
    if (F.apercu) return; lire.forEach((f) => F.lire(f).catch(() => {}));
    const x = P[univers] || P.tous; if (!x || (tel && !F.tel())) return; PHOTOS[x.src] ||= x;
    const l = document.createElement("link"); l.rel = "preload"; l.as = "image"; l.setAttribute("fetchpriority", "high"); const j = tailles(x.src); if (j) { l.setAttribute("imagesrcset", j); l.setAttribute("imagesizes", places(x.sizes)); } else l.href = pleine(x.src); document.head.append(l);
  };
  /** Largeur / hauteur d'une photo : on réserve la bonne place. */
  F.ratio = (src) => { const m = PHOTOS[src]; return m ? m.l / m.h : 0.8; };

  /* ---------- Particulier / Commerce (même mémoire que le site) ---------- */
  const CLE_U = "site-photo-univers", norme = (v) => (/^commerce/.test(v || "") ? "commerces" : /^particulier/.test(v || "") ? "particuliers" : null);
  let univers = norme(new URLSearchParams(location.search).get("pour")) || norme(location.hash.slice(1));   // « #commerces » : anciens liens
  if (univers) try { localStorage.setItem(CLE_U, univers); } catch (e) {}
  try { univers ||= norme(localStorage.getItem(CLE_U)); } catch (e) {}
  univers ||= "particuliers"; H.dataset.univers = univers;
  const abonnes = [];
  F.univers = () => univers;
  F.surUnivers = (f) => abonnes.push(f);
  /** L'admin a changé un texte ou une photo : la page se redessine sur place. */
  F.rafraichir = () => Promise.all(abonnes.map((f) => f(univers)));
  // une page « à deux publics » a deux adresses pour Google : la page et la page?pour=commerces
  F.adresse = () => { const c = F.$('link[rel="canonical"]'); if (!c || !c.dataset.univers) return; c.href = c.href.split("?")[0] + (univers === "commerces" ? "?pour=commerces" : ""); F.$('meta[property="og:url"]')?.setAttribute("content", c.href); };
  F.choisirUnivers = (u) => {
    if (u === univers) return; univers = u; H.dataset.univers = u;
    try { localStorage.setItem(CLE_U, u); } catch (e) {}
    if (!("prive" in H.dataset)) { const url = new URL(location); url.searchParams.set("pour", u); url.hash = ""; history.replaceState(null, "", url); F.adresse(); }   // l'admin garde son adresse
    abonnes.forEach((f) => f(u));
  };

  /* ---------- Jour / nuit : par défaut, le site suit le soleil d'Ath. Le choix du visiteur vaut aussi dans sa galerie. ---------- */
  const CLE_L = "theme"; let choix = null;
  try { choix = localStorage.getItem(CLE_L); } catch (e) {}
  F.nuit = () => H.dataset.lumiere === "nuit";
  F.poserLumiere = () => {
    const force = new URLSearchParams(location.search).get("lumiere");
    const nuit = force ? force === "nuit" : /^(jour|nuit)$/.test(choix) ? choix === "nuit" : window.Lumiere.maintenant().deg < -0.833;
    H.dataset.lumiere = nuit ? "nuit" : "jour";
    F.$('meta[name="theme-color"]')?.setAttribute("content", nuit ? "#1c1c1f" : "#ededf0");
    F.$$(".interrupteur").forEach((b) => b.setAttribute("aria-checked", String(nuit)));
  };
  F.poserLumiere();
  H.classList.add("js"); F.adresse();

  /* ---------- Statistiques de visite (Cloudflare, anonymes, sans cookie) ---------- */
  if (!F.apercu && !("prive" in H.dataset)) addEventListener("load", async () => {
    const jeton = (await F.lire("site.json").catch(() => ({}))).statistiques_cloudflare; if (!/^[0-9a-f]{32}$/i.test(jeton || "")) return;
    const t = document.createElement("script"); t.defer = true; t.src = "https://static.cloudflareinsights.com/beacon.min.js"; t.setAttribute("data-cf-beacon", JSON.stringify({ token: jeton })); document.head.append(t);
  });

  /* ---------- Petites mécaniques ---------- */
  /** Animation à la main, annulable : F.anime({ duree, courbe, maj, fin }) */
  F.anime = ({ duree = 600, delai = 0, courbe = F.c.sortie, maj, fin }) => {
    let id, t0 = null, stop = false;
    if (F.calme) { maj(1); fin?.(); return () => {}; }
    const pas = (t) => { if (stop) return; t0 ??= t + delai; const k = F.borne((t - t0) / duree); if (t >= t0) maj(courbe(k), k); if (k < 1) id = requestAnimationFrame(pas); else fin?.(); };
    id = requestAnimationFrame(pas);
    return () => { stop = true; cancelAnimationFrame(id); };
  };
  F.c = {
    lin: (t) => t,
    sortie: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
    traverse: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    expo: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2),
  };
  /** Ressort : va vers .but, avec de l'élan. Se met à jour tout seul tant qu'il bouge. */
  F.Ressort = class {
    constructor(maj, { raideur = 170, frein = 18, precision = 0.01 } = {}) { this.x = 0; this.v = 0; this.but = 0; this.maj = maj; this.k = raideur; this.f = frein; this.p = precision; }
    vers(b) { this.but = b; this.lancer(); }
    poser(x) { this.x = this.but = x; this.v = 0; this.maj(x, 0); }
    lancer() {
      if (this.id) return; let t0 = performance.now();
      const pas = (t) => {
        let dt = Math.min(0.034, (t - t0) / 1000); t0 = t;
        for (let i = 0; i < 2; i++) { const h = dt / 2; this.v += (-this.k * (this.x - this.but) - this.f * this.v) * h; this.x += this.v * h; }
        if (Math.abs(this.v) < this.p && Math.abs(this.x - this.but) < this.p) { this.x = this.but; this.v = 0; this.id = 0; this.maj(this.x, 0); return; }
        this.maj(this.x, this.v); this.id = requestAnimationFrame(pas);
      };
      this.id = requestAnimationFrame(pas);
    }
  };

  /** Découpe un titre en mots (le texte entier reste lisible par les lecteurs d'écran). */
  F.decouper = (el) => {
    if (el.dataset.decoupe) return; el.dataset.decoupe = "1"; el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    if (!/^H[1-6]$/.test(el.tagName) && !el.hasAttribute("role")) el.setAttribute("role", "text");
    let i = 0;
    const traiter = (n) => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/([ \n\t]+)/).forEach((m) => {
          if (!m) return; if (/^[ \n\t]+$/.test(m)) { f.append(" "); return; }
          const s = document.createElement("span"); s.className = "mot"; s.setAttribute("aria-hidden", "true"); s.style.setProperty("--i", i); s.style.setProperty("--c", i % 7); i++; s.textContent = m; f.append(s);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1 && n.tagName !== "BR") [...n.childNodes].forEach(traiter);
    };
    [...el.childNodes].forEach(traiter);
  };
  const oeil = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("net"); oeil.unobserve(e.target); } }), { rootMargin: "0px 0px -9% 0px", threshold: 0.01 });
  /** Prépare tout ce qui apparaît dans un morceau de page. */
  F.reveler = (racine = document) => {
    F.$$(".point, .defile", racine).forEach(F.decouper);
    F.$$(".point, .monte, .rideau, .trio", racine).forEach((e) => { if (!e.closest("[data-attend]")) oeil.observe(e); });
    if (!CSS.supports("animation-timeline: view()")) F.$$(".defile", racine).forEach((e) => { e.classList.remove("defile"); e.classList.add("point"); oeil.observe(e); });
  };
  F.montrer = (racine) => F.$$(".point, .monte, .rideau", racine).concat(racine.matches?.(".point, .monte, .rideau") ? [racine] : []).forEach((e) => e.classList.add("net"));

  /* ============================================================ LES GESTES */

  /* 1. Interrupteur écrasé : le disque s'étire en roulant, s'écrase à l'arrivée, se remet. */
  const interrupteur = () => `<button class="interrupteur" type="button" role="switch" aria-checked="${F.nuit()}" aria-label="Mode nuit"><span class="rail"></span><span class="pouce"></span></button>`;
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".interrupteur"); if (!b) return;
    const nuit = !F.nuit(); choix = nuit ? "nuit" : "jour"; try { localStorage.setItem(CLE_L, choix); } catch (x) {}
    const u = new URL(location); if (u.searchParams.has("lumiere")) { u.searchParams.delete("lumiere"); history.replaceState(null, "", u); }
    F.poserLumiere();
    const p = F.$(".pouce", b), a = nuit ? 0 : 24, z = nuit ? 24 : 0, s = Math.sign(z - a), k = (x, sx, sy, o) => ({ transform: `translateX(${x}px) scale(${sx}, ${sy})`, offset: o });
    if (!F.calme) p.animate([k(a, 1, 1, 0), k(a + s * 6, 1.62, 0.66, 0.3), k(a + s * 18, 1.4, 0.76, 0.58), k(z, 0.84, 1.16, 0.78), k(z, 1.05, 0.96, 0.9), k(z, 1, 1, 1)], { duration: 520, easing: "cubic-bezier(.4,.1,.3,1)" });
  });

  /* 3. Bouton magnétique : le bouton suit un peu la souris, son texte suit davantage. */
  F.magnetique = (b) => {
    if (!F.souris || F.calme || b.dataset.aimant) return; b.dataset.aimant = "1";
    const dedans = F.$$(".cta-t > i, .cta-f svg", b).filter((x, i) => i < 2); let tx = 0, ty = 0;
    const pose = () => { b.style.transform = `translate3d(${rx.x}px, ${ry.x}px, 0)`; dedans[0].style.transform = `translate3d(${rx.x * 0.75}px, ${ry.x * 0.75}px, 0)`; };
    const rx = new F.Ressort(pose, { raideur: 210, frein: 15, precision: 0.05 }), ry = new F.Ressort(pose, { raideur: 210, frein: 15, precision: 0.05 });
    addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect(), cx = r.left - rx.x + r.width / 2, cy = r.top - ry.x + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy;
      const pres = Math.abs(dx) < r.width / 2 + 46 && Math.abs(dy) < r.height / 2 + 46;
      const nx = pres ? F.borne(dx * 0.26, -26, 26) : 0, ny = pres ? F.borne(dy * 0.34, -16, 16) : 0;
      if (nx !== tx || ny !== ty) { tx = nx; ty = ny; rx.vers(nx); ry.vers(ny); }
    }, { passive: true });
  };

  /* 4. Onglet glissant : le bord d'attaque part devant, l'autre rattrape ; les lettres s'inversent sous la pastille. */
  F.onglets = (el, liste, actif, choisir) => {
    el.classList.add("onglets"); el.setAttribute("role", "group");
    el.innerHTML = liste.map((o) => `<button type="button" data-v="${o.v}" aria-pressed="${o.v === actif}">${F.t(o.t)}</button>`).join("") + `<div class="copie" aria-hidden="true">${liste.map((o) => `<span>${F.t(o.t)}</span>`).join("")}</div>`;
    const bs = F.$$("button", el), copie = F.$(".copie", el); let i = Math.max(0, liste.findIndex((o) => o.v === actif));
    const poser = (n, anime) => {
      const b = bs[n], l = el.clientWidth; if (!l) return;
      el.classList.toggle("vers-droite", anime && n > i); el.classList.toggle("vers-gauche", anime && n < i);
      if (!anime) copie.style.transition = "none";
      copie.style.setProperty("--g", b.offsetLeft + "px"); copie.style.setProperty("--d", l - b.offsetLeft - b.offsetWidth + "px");
      if (!anime) { copie.offsetWidth; copie.style.transition = ""; }
      bs.forEach((x, k) => x.setAttribute("aria-pressed", String(k === n))); i = n;
    };
    bs.forEach((b, n) => b.addEventListener("click", () => { if (n !== i) { poser(n, true); choisir(liste[n].v); } }));
    new ResizeObserver(() => poser(i, false)).observe(el); document.fonts?.ready.then(() => poser(i, false)); poser(i, false);
    return { mettre: (v) => { const n = liste.findIndex((o) => o.v === v); if (n >= 0 && n !== i) poser(n, true); } };
  };
  F.ongletsUnivers = (el) => { const o = F.onglets(el, [{ v: "particuliers", t: "Particulier" }, { v: "commerces", t: "Commerce" }], univers, F.choisirUnivers); el.setAttribute("aria-label", "Vous êtes"); F.surUnivers(o.mettre); return o; };

  /* 9. L'étiquette qui suit la souris et penche avec la vitesse. */
  F.etiquette = (zone, selecteur, texte) => {
    if (!F.souris) return;
    const e = document.createElement("div"); e.className = "etiquette"; e.setAttribute("aria-hidden", "true"); document.body.append(e);
    let vue = false, vx = 0, inc = 0;
    const pose = () => { e.style.transform = `translate3d(${x.x + 14}px, ${y.x + 16}px, 0) rotate(${inc}deg)`; };
    const x = new F.Ressort((p, v) => { vx = v; inc = F.calme ? 0 : F.borne(v * 0.02, -32, 32); pose(); }, { raideur: 150, frein: 19, precision: 0.05 }), y = new F.Ressort(pose, { raideur: 150, frein: 19, precision: 0.05 });
    zone.addEventListener("pointermove", (ev) => {
      const c = ev.target.closest(selecteur);
      if (c) { e.textContent = typeof texte === "function" ? texte(c) : texte; if (!vue) { x.poser(ev.clientX); y.poser(ev.clientY); vue = true; e.classList.add("vue"); } x.vers(ev.clientX); y.vers(ev.clientY); }
      else if (vue) { vue = false; e.classList.remove("vue"); }
    }, { passive: true });
    const partir = () => { vue = false; e.classList.remove("vue"); };
    zone.addEventListener("pointerleave", partir); addEventListener("scroll", () => vue && partir(), { passive: true });
  };

  /* 10. Cœur liquide */
  F.coeur = (n, pris = false) => `<button class="coeur-liquide${pris ? " plein" : ""}" type="button" aria-pressed="${pris}" aria-label="Coup de cœur, photo ${n}"><svg viewBox="0 0 48 44" aria-hidden="true"><defs><clipPath id="co${n}"><path d="M24 42 6.2 24.6C1.2 19.7 1 12 5.7 7.2 10.4 2.4 18 2.5 22.7 7.4L24 8.8l1.3-1.4C30 2.5 37.6 2.4 42.3 7.2 47 12 46.800 19.700 41.800 24.600Z"/></clipPath></defs><path class="bord" d="M24 42 6.2 24.6C1.2 19.7 1 12 5.700 7.200 10.400 2.400 18 2.500 22.700 7.400L24 8.800l1.300-1.400C30 2.500 37.600 2.400 42.300 7.200 47 12 46.800 19.700 41.800 24.600Z"/><g clip-path="url(#co${n})"><g class="eau"><path class="vague b" d="M0 5q6-5 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0V70H0Z"/><path class="vague" d="M0 7q6 5 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0V70H0Z"/></g></g></svg></button>`;
  F.surCoeur = (zone, dire) => zone.addEventListener("click", (e) => {
    const b = e.target.closest(".coeur-liquide"); if (!b) return; e.preventDefault(); e.stopPropagation();
    const oui = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(oui)); b.classList.add("bouge"); b.classList.remove("plein");
    clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove("bouge"); if (oui) { b.classList.add("plein"); navigator.vibrate?.(12); } }, F.calme ? 0 : oui ? 950 : 520); dire?.(F.$$('.coeur-liquide[aria-pressed="true"]', zone).length, b, oui);
  });

  /* ============================================================ EN-TÊTE, MENU, PIED */
  const LIENS = [["travail", "Mon travail", "Travail"], ["services", "Tarifs", "Tarifs"], ["moi", "Qui suis-je", "Qui suis-je"], ["contact", "Contact", "Contact"], ["galerie/index", "Espace client", "Espace client"]];
  const ici = (F.ici = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "")), lien = (F.lien = (p) => RACINE + p + ".html"), ACCUEIL = RACINE;
  const courant = (h) => (h === ici || (/^tarifs-/.test(ici) && h === "services") ? ' aria-current="page"' : "");

  // petit soleil au-dessus ou sous l'horizon, à sa vraie hauteur
  F.aujourdhui = () => {
    const m = window.Lumiere.maintenant(), y = F.borne(12 - m.deg * 0.2, 3, 17), jour = m.deg > -0.833;
    return `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M0 ${jour ? 14 : 8}h20" stroke="currentColor" stroke-width="1.2" opacity=".75"/><circle cx="10" cy="${jour ? Math.min(14, y).toFixed(1) : 13}" r="3" fill="currentColor" opacity="${jour ? 1 : 0.6}"/></svg><span><b>Ath, ${window.Lumiere.heure(m.ms, ":")}</b>, ${m.etat}</span>`;
  };

  F.charpente = ({ surPhoto = false } = {}) => {
    const b = document.body;
    b.insertAdjacentHTML("afterbegin", `<a class="evite" href="#contenu">Aller au contenu</a>
    <header class="tete${surPhoto ? " sur-photo debut" : ""}">
      <a class="nom" href="${ACCUEIL}" translate="no">Nicolas Leveugle</a>
      <span class="jourdhui" title="La lumière à Ath, en ce moment">${F.aujourdhui()}</span>
      <nav aria-label="Pages">${LIENS.map(([h, , t]) => `<a href="${lien(h)}"${courant(h)}>${t}</a>`).join("")}<span class="sous" aria-hidden="true"></span></nav>
      ${interrupteur()}${F.cta("Réserver", lien("contact"))}
    </header>`);
    b.insertAdjacentHTML("beforeend", `<div class="fond-menu"></div><div class="socle${surPhoto ? " attend" : ""}">
      <div class="volet-menu" id="menu"><nav aria-label="Menu"><ul>${LIENS.map(([h, t], i) => `<li class="vm" style="--i:${LIENS.length - i}"><a href="${lien(h)}"${courant(h)}>${t}</a></li>`).join("")}</ul></nav>
      <div class="volet-bas vm" style="--i:0"><span class="jourdhui">${F.aujourdhui()}</span>${interrupteur()}</div></div>
      <nav class="socle-barre" aria-label="Accès rapide"><button type="button" aria-expanded="false" aria-controls="menu"><span>Menu</span><span class="traits" aria-hidden="true"><i></i><i></i></span></button>${ici === "contact" ? `<a class="vers-whatsapp" href="${lien("contact")}" target="_blank" rel="noopener"><span>WhatsApp</span>${FLECHE}</a>` : `<a href="${lien("contact")}"><span>Réserver</span>${FLECHE}</a>`}</nav></div>`);

    if (ici === "contact") F.lire("contact.json").then((c) => (F.$(".vers-whatsapp").href = c.whatsapp_url || "mailto:" + c.email));
    const tete = F.$(".tete"), socle = F.$(".socle"), bm = F.$(".socle-barre button"), fond = F.$(".fond-menu"), volet = F.$(".volet-menu"); volet.inert = true;
    const menu = (o) => { socle.classList.toggle("ouvert", o); fond.classList.toggle("vu", o); bm.setAttribute("aria-expanded", String(o)); bm.firstElementChild.textContent = o ? "Fermer" : "Menu"; volet.inert = !o; };
    bm.addEventListener("click", () => menu(!socle.classList.contains("ouvert"))); fond.addEventListener("click", () => menu(false));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && socle.classList.contains("ouvert")) { menu(false); bm.focus(); } });
    setInterval(() => F.$$(".jourdhui").forEach((j) => (j.innerHTML = F.aujourdhui())), 30000);

    // tant que « Réserver » est caché (ouverture), le menu occupe sa place jusqu'au bord
    const placeCta = () => { const b = F.$(".cta", tete); if (b.offsetWidth) tete.style.setProperty("--place-cta", b.offsetWidth + parseFloat(getComputedStyle(tete).columnGap || 0) + "px"); };
    placeCta(); document.fonts?.ready.then(placeCta); addEventListener("resize", placeCta);

    // le trait qui glisse sous les liens
    const nav = F.$(".tete nav"), sous = F.$(".sous", nav), as = F.$$("a", nav), base = as.find((a) => a.hasAttribute("aria-current")); let der = null;
    const viser = (a) => { if (!a) { nav.classList.remove("vu"); return; } const g = a.offsetLeft + 13, d = nav.clientWidth - a.offsetLeft - a.offsetWidth + 13; nav.classList.toggle("vers-droite", !!der && a.offsetLeft > der.offsetLeft); nav.classList.toggle("vers-gauche", !!der && a.offsetLeft < der.offsetLeft); if (!nav.classList.contains("vu")) { sous.style.transition = "opacity .2s"; } else sous.style.transition = ""; sous.style.setProperty("--g", g + "px"); sous.style.setProperty("--d", d + "px"); nav.classList.add("vu"); der = a; };
    as.forEach((a) => { a.addEventListener("pointerenter", () => viser(a)); a.addEventListener("focus", () => viser(a)); }); nav.addEventListener("pointerleave", () => viser(base)); document.fonts?.ready.then(() => viser(base));

    // en-tête : s'efface quand on descend, revient quand on remonte. Socle : prend le contraste de la section.
    const tons = () => { const y = innerHeight - 46; const s = document.elementsFromPoint(innerWidth / 2, y).find((e) => !socle.contains(e) && e !== fond && e.closest("[data-ton], main, footer")); const sombre = !!s?.closest('[data-ton="sombre"], .ouverture') ; socle.classList.toggle("clair", sombre || F.nuit()); };
    let avant = scrollY, prevu = 0;
    const defile = () => {
      prevu = 0; const y = scrollY, ouv = F.$(".ouverture"), haut = ouv ? ouv.offsetHeight - 70 : 0;
      tete.classList.toggle("loin", y > 12); if (surPhoto) { tete.classList.toggle("sur-photo", y < haut); tete.classList.toggle("debut", y < haut * 0.5); }
      if (Math.abs(y - avant) > 6 || y < 10) { tete.classList.toggle("haut", y > avant && y > (surPhoto ? haut * 0.35 : 90)); avant = y; }
      tons();
    };
    addEventListener("scroll", () => { prevu ||= requestAnimationFrame(defile); }, { passive: true }); addEventListener("resize", defile); requestAnimationFrame(defile); F.tons = tons; setTimeout(tons, 600);
    new MutationObserver(tons).observe(H, { attributes: true, attributeFilter: ["data-lumiere"] });
  };

  F.pied = async () => {
    const p = document.createElement("footer"); p.className = "pied"; p.dataset.ton = "sombre";
    const c = await F.lire("contact.json");
    p.innerHTML = `<div class="grille"><div class="pied-mot"><p class="t-m">Photographe à Ath</p><p class="corps">${F.t("Wallonie et Bruxelles. Réponse sous 48 h.")}</p></div>
      <ul>${LIENS.map(([h, t]) => `<li><a class="zoome" data-t="${t}" href="${lien(h)}">${t}</a></li>`).join("")}</ul>
      <ul><li><a class="zoome" data-t="WhatsApp" href="${c.whatsapp_url}" target="_blank" rel="noopener">WhatsApp</a></li><li><a class="zoome" data-t="Instagram" href="${c.instagram_url}" target="_blank" rel="noopener">Instagram</a></li><li><a class="zoome" data-t="E-mail" href="mailto:${c.email}">E-mail</a></li></ul></div>
      <a class="pied-signe" href="${ACCUEIL}" style="display:block" aria-label="Nicolas Leveugle, accueil"><svg aria-hidden="true"></svg></a>
      <div class="pied-bas petit"><span>© ${new Date().getFullYear()} Nicolas Leveugle Photographie, Ath</span><span class="jourdhui">${F.aujourdhui()}</span><span><a href="${RACINE}mentions-legales.html">Mentions légales</a> &nbsp; <a href="${RACINE}confidentialite.html">Confidentialité</a></span></div>`;
    F.$("main").after(p);
    // le nom, en très grand : il s'ouvre comme un zoom quand on arrive en bas
    const s = await F.signe(), svg = F.$(".pied-signe svg", p), final = () => (F.tel() ? [["Nicolas", window.Signe.zoom(7, 0.12, 0.5)], ["Leveugle", window.Signe.zoom(8, 0.5, 1)]] : [["Nicolas Leveugle", window.Signe.zoom(16)]]);
    const dessiner = (k) => {
      const lignes = final().map(([m, t]) => s.svg(m, t.map((v) => v * k))); const L = Math.max(...final().map(([m, t]) => s.mesurer(m, t).l)) * 1000; let y = 0, d = "";
      lignes.forEach((l, i) => { const fin = s.mesurer(...final()[i]).l * 1000, e = L / fin; y += l.cap * e + (i ? 60 * e : 0); d += `<path transform="translate(0 ${y.toFixed(1)}) scale(${e.toFixed(4)})" d="${l.d}"/>`; });
      svg.setAttribute("viewBox", `0 0 ${L.toFixed(0)} ${(y + 215).toFixed(0)}`); svg.innerHTML = d;
    };
    dessiner(F.calme ? 1 : 0); new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); F.anime({ duree: 1500, courbe: F.c.sortie, maj: dessiner }); } }, { threshold: 0.25 }).observe(svg);
    let l = innerWidth; addEventListener("resize", () => { if ((l < 900) !== F.tel()) { l = innerWidth; dessiner(1); } });
    F.tons?.();
  };
  let signe; F.signe = () => (signe ||= fetch(RACINE + "fonts/signe.json").then((r) => r.json()).then((d) => new window.Signe(d)));
})();
