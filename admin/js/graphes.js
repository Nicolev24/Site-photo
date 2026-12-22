/* ============================================================
   ADMIN — les graphiques, dessinés en SVG à la vraie taille de l'écran.
   Une courbe se dessine de gauche à droite, un chiffre monte, une barre pousse.
   Chaque graphique rend une fonction : l'appeler lance son animation.
   ============================================================ */
(function () {
  "use strict";
  const A = (window.A = window.A || {}), F = window.F, NS = "http://www.w3.org/2000/svg", nb = new Intl.NumberFormat("fr-BE");
  const G = (A.graphe = {}); A.nb = (n) => nb.format(Math.round(n));
  const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };
  const jourCourt = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("fr-BE", { day: "numeric", month: "short" }), jourLong = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("fr-BE", { weekday: "long", day: "numeric", month: "long" });
  A.jourCourt = jourCourt;

  /** Courbe douce qui ne dépasse jamais les vraies valeurs (interpolation monotone). */
  function trace(P) {
    const n = P.length; if (n < 2) return n ? `M${P[0][0]} ${P[0][1]}` : ""; const d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
    for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
    let s = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) { const h = (P[i + 1][0] - P[i][0]) / 3; s += `C${(P[i][0] + h).toFixed(1)} ${(P[i][1] + m[i] * h).toFixed(1)} ${(P[i + 1][0] - h).toFixed(1)} ${(P[i + 1][1] - m[i + 1] * h).toFixed(1)} ${P[i + 1][0].toFixed(1)} ${P[i + 1][1].toFixed(1)}`; }
    return s;
  }
  let id = 0;

  /** Le chiffre qui monte. */
  A.compter = (e, v, dire = A.nb) => { const de = e._v || 0; e._v = v; if (document.hidden) { e.textContent = dire(v); return; } F.anime({ duree: 1300, maj: (k) => (e.textContent = dire(F.mix(de, v, k))) }); };

  /** Petite courbe d'un chiffre clé (sans axes : la tendance, rien d'autre). */
  G.etincelle = (z, v, serie = 1) => {
    const L = 112, H = 40, max = Math.max(1, ...v), P = v.map((x, i) => [3 + (i / Math.max(1, v.length - 1)) * (L - 10), H - 5 - (x / max) * (H - 12)]), i = ++id, d = trace(P), [fx, fy] = P[P.length - 1];
    z.innerHTML = `<svg viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" aria-hidden="true" style="--s:var(--s${serie})"><defs><linearGradient id="e${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--s)" stop-opacity=".26"/><stop offset="1" stop-color="var(--s)" stop-opacity="0"/></linearGradient></defs><g class="g-voile"><path d="${d}L${fx} ${H}L${P[0][0]} ${H}Z" fill="url(#e${i})"/><path d="${d}" class="g-trait"/></g><circle class="g-bout" cx="${fx}" cy="${fy}" r="4"/></svg>`;
    return () => z.firstElementChild.classList.add("va");
  };

  /** Grande courbe : la période, et la même durée juste avant en gris. Le curseur accroche le jour le plus proche. */
  G.courbe = (z, { serie, avant, cle, mots }) => {
    z.classList.add("g-courbe"); z.innerHTML = `<div class="g-dessin" tabindex="0" role="img"></div><div class="g-bulle" hidden></div>`; const dessin = z.firstElementChild, bulle = z.lastElementChild; let va = false, geo, ici = -1;
    const val = (s) => s.map((x) => x[cle]), V = val(serie), W = avant ? val(avant) : null; dessin.setAttribute("aria-label", `${mots[1]} par jour, du ${jourCourt(serie[0].jour)} au ${jourCourt(serie[serie.length - 1].jour)} : ${A.nb(V.reduce((a, b) => a + b, 0))} au total. Flèches pour lire jour par jour.`);
    const dessiner = () => {
      const L = dessin.clientWidth, H = dessin.clientHeight; if (!L) return; const max = Math.max(4, ...V, ...(W || [])), pasBrut = max / 4, dix = 10 ** Math.floor(Math.log10(pasBrut)), pas = [1, 2, 2.5, 5, 10].map((k) => k * dix).find((p) => p >= pasBrut && p % 1 === 0) || Math.ceil(pasBrut), haut = pas * 4;
      const g = 12 + String(A.nb(haut)).length * 8, d = 10, h = 12, b = 26, x = (i) => g + (i / Math.max(1, V.length - 1)) * (L - g - d), y = (v) => h + (1 - v / haut) * (H - h - b); geo = { x, y, L, H, g, d, b };
      const s = el("svg", { viewBox: `0 0 ${L} ${H}`, width: L, height: H, "aria-hidden": "true" }), n = ++id, df = el("defs", {}, s), gr = el("linearGradient", { id: "c" + n, x1: 0, y1: 0, x2: 0, y2: 1 }, df); el("stop", { offset: 0, "stop-color": "var(--s1)", "stop-opacity": 0.2 }, gr); el("stop", { offset: 1, "stop-color": "var(--s1)", "stop-opacity": 0.01 }, gr);
      for (let k = 0; k <= 4; k++) { el("line", { x1: g, x2: L - d, y1: y(pas * k), y2: y(pas * k), class: "g-grille" }, s); el("text", { x: g - 9, y: y(pas * k) + 4, class: "g-axe", "text-anchor": "end" }, s).textContent = A.nb(pas * k); }
      const cran = Math.max(1, Math.ceil(V.length / Math.max(3, Math.floor((L - g) / 92)))); for (let i = V.length - 1; i >= 0; i -= cran) el("text", { x: x(i), y: H - 5, class: "g-axe", "text-anchor": i === V.length - 1 ? "end" : x(i) < g + 20 ? "start" : "middle" }, s).textContent = jourCourt(serie[i].jour);
      const voile = el("g", { class: "g-voile" }, s), P = V.map((v, i) => [x(i), y(v)]), t = trace(P); if (W) el("path", { d: trace(W.map((v, i) => [x(i), y(v)])), class: "g-avant" }, voile);
      el("path", { d: `${t}L${x(V.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z`, fill: `url(#c${n})` }, voile); el("path", { d: t, class: "g-trait", style: "--s:var(--s1)" }, voile);
      el("circle", { cx: P[P.length - 1][0], cy: P[P.length - 1][1], r: 4.5, class: "g-bout", style: "--s:var(--s1)" }, s); el("line", { class: "g-curseur", y1: h, y2: H - b }, s); el("circle", { r: 5, class: "g-point", style: "--s:var(--s1)" }, s); dessin.replaceChildren(s); if (va) s.classList.add("va", "deja");
    };
    const viser = (i) => {
      if (!geo) return; i = F.borne(i, 0, V.length - 1); if (i === ici) return; ici = i; const { x, y, L } = geo, c = F.$(".g-curseur", dessin), p = F.$(".g-point", dessin); dessin.classList.add("vise"); c.setAttribute("x1", x(i)); c.setAttribute("x2", x(i)); p.setAttribute("cx", x(i)); p.setAttribute("cy", y(V[i]));
      bulle.replaceChildren(); const li = (classe, v, t) => { const r = document.createElement("p"); r.className = classe; const b = document.createElement("b"); b.textContent = A.nb(v); r.append(b, " " + t); bulle.append(r); }, d = document.createElement("small"); d.textContent = jourLong(serie[i].jour); bulle.append(d); li("s1", V[i], mots[V[i] > 1 ? 1 : 0]); if (W) li("s0", W[i], `le ${jourCourt(avant[i].jour)}`);
      bulle.hidden = false; const l = bulle.offsetWidth; bulle.style.transform = `translate(${F.borne(x(i) - l / 2, 4, L - l - 4)}px, 0)`;
    };
    const partir = () => { ici = -1; bulle.hidden = true; dessin.classList.remove("vise"); };
    dessin.addEventListener("pointermove", (e) => { const r = dessin.getBoundingClientRect(); viser(Math.round(((e.clientX - r.left - geo.g) / (r.width - geo.g - geo.d)) * (V.length - 1))); }); dessin.addEventListener("pointerleave", partir); dessin.addEventListener("blur", partir);
    dessin.addEventListener("keydown", (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); viser((ici < 0 ? V.length - 1 - (k > 0 ? 0 : -1) : ici) + k); } });
    let l0 = 0; new ResizeObserver(() => { if (dessin.clientWidth !== l0) { l0 = dessin.clientWidth; dessiner(); } }).observe(dessin); dessiner();
    return () => { va = true; F.$("svg", dessin)?.classList.add("va"); };
  };

  /** Barres couchées : une seule teinte, la plus grande en premier. */
  G.barres = (z, lignes, { serie = 1, dire = A.nb, vide = "Pas encore de données." } = {}) => {
    if (!lignes.length) { z.innerHTML = `<p class="a-vide">${F.t(vide)}</p>`; return () => {}; } const max = Math.max(...lignes.map((l) => l.v)), ul = document.createElement("ul"); ul.className = "g-barres"; ul.style.setProperty("--s", `var(--s${serie})`);
    lignes.forEach((l, i) => { const li = document.createElement("li"), n = document.createElement("span"), v = document.createElement("b"), p = document.createElement("i"); n.textContent = l.nom; v.textContent = dire(l.v); p.style.setProperty("--p", l.v / max); p.style.setProperty("--i", i); li.append(n, v, p); ul.append(li); }); z.replaceChildren(ul); return () => ul.classList.add("va");
  };

  /** Anneau : trois parts au plus, nommées à côté. */
  G.anneau = (z, parts, titre) => {
    const T = parts.reduce((t, p) => t + p.v, 0); if (!T) { z.innerHTML = `<p class="a-vide">Pas encore de données.</p>`; return () => {}; } if (parts.length > 3) parts = [...parts.slice(0, 2), { nom: "Autre", v: parts.slice(2).reduce((t, p) => t + p.v, 0) }];
    const R = 46, C = 2 * Math.PI * R; let a = 0; const pct = (v) => Math.round((v / T) * 100), arcs = parts.map((p, i) => { const l = (p.v / T) * C, s = `<circle r="${R}" cx="60" cy="60" style="--s:var(--s${i + 1});--l:${Math.max(0.5, l - (parts.length > 1 ? 3 : 0)).toFixed(1)};--c:${C.toFixed(1)};--i:${i}" transform="rotate(${((a / C) * 360 - 90).toFixed(2)} 60 60)"/>`; a += l; return s; }).join("");
    z.innerHTML = `<div class="g-anneau"><div><svg viewBox="0 0 120 120" aria-hidden="true">${arcs}</svg><p><b>${pct(parts[0].v)} %</b><small></small></p></div><ul></ul></div>`; F.$("small", z).textContent = titre(parts[0].nom);
    const ul = F.$("ul", z); parts.forEach((p, i) => { const li = document.createElement("li"); li.style.setProperty("--s", `var(--s${i + 1})`); const n = document.createElement("span"), b = document.createElement("b"); n.textContent = p.nom; b.textContent = pct(p.v) + " %"; li.append(n, b); ul.append(li); }); return () => F.$("svg", z).classList.add("va");
  };

  /** Le soleil d'Ath aujourd'hui : utile pour caler une séance. */
  G.soleil = (z) => {
    const S = window.Lumiere, t = Date.now(), j = S.jour(t), q = S.parties(t), base = t - (q.h * 60 + q.mn) * 60000, L = 300, H = 92, haut = Math.max(18, j.zenith), DEB = (j.lever - base) / 36e5 - 1.5, FIN = (j.coucher - base) / 36e5 + 1.5, x = (m) => (((m - base) / 36e5 - DEB) / (FIN - DEB)) * L, y = (d) => 72 - (d / haut) * 60, P = (a, b, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const m = a + ((b - a) * i) / n; return `${i ? "L" : "M"}${x(m).toFixed(1)} ${y(S.hauteur(m)).toFixed(1)}`; }).join(""), deg = S.hauteur(t), cx = F.borne(x(t), 6, L - 6);
    z.innerHTML = `<svg class="g-soleil" viewBox="0 0 ${L} ${H}" aria-hidden="true"><path class="arc" d="${P(base + DEB * 36e5, base + FIN * 36e5)}"/><path class="dore" d="${P(j.lever, j.doreeMatinFin || j.lever)}"/><path class="dore" d="${P(j.doreeDebut || j.coucher, j.coucher)}"/><path class="sol" d="M0 ${y(-0.833)}H${L}"/><circle class="${deg > -0.833 ? "jour" : "nuit"}" cx="${cx}" cy="${F.borne(y(deg), 6, H - 6)}" r="6"/></svg><p class="g-heures"><span>Lever <b>${S.heure(j.lever)}</b></span><span>Lumière dorée <b>${S.heure(j.doreeDebut)} → ${S.heure(j.coucher)}</b></span></p>`;
    return () => {};
  };
})();
