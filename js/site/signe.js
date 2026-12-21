/* ============================================================
   LE SIGNE — « Nicolas Leveugle » en lettres-zoom.
   Chaque lettre existe en deux largeurs (étroite = téléobjectif,
   large = grand-angle). On mélange les deux en direct : le nom peut
   s'étirer lettre par lettre, sans jamais perdre sa hauteur.
   ============================================================ */
(function () {
  "use strict";
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const COUPLES = { Le: -0.012, ev: -0.014, ve: -0.014, eu: 0, ug: 0, gl: 0, Ni: 0 };

  class Signe {
    constructor(d) { this.d = d; }
    /** Position de chaque lettre. t = largeurs 0..1. Rend { l: largeur totale en em, x: [..] } */
    mesurer(mot, t) {
      let x = 0; const xs = [];
      for (let i = 0; i < mot.length; i++) {
        const c = mot[i], g = this.d.l[c];
        xs.push(x);
        if (c === " ") { x += 0.12 + 0.1 * t[i]; continue; }
        const w = g.w[0] + (g.w[1] - g.w[0]) * t[i];
        x += w - 0.022 - 0.026 * t[i] + (COUPLES[c + (mot[i + 1] || "")] || 0);
      }
      return { l: x + 0.022 + 0.026 * t[t.length - 1], x: xs };
    }
    /** Trace une lettre dans ctx, origine = ligne de base. */
    lettre(ctx, c, t, x, y, s) {
      const g = this.d.l[c]; if (!g) return;
      const a = g.p[0], b = g.p[1]; let k = 0;
      const X = () => x + (a[k] + (b[k++] - a[k - 1]) * t) * s;
      const Y = () => y - (a[k] + (b[k++] - a[k - 1]) * t) * s;
      for (const o of g.o) {
        if (o === "M") ctx.moveTo(X(), Y());
        else if (o === "L") ctx.lineTo(X(), Y());
        else if (o === "Q") ctx.quadraticCurveTo(X(), Y(), X(), Y());
        else if (o === "C") ctx.bezierCurveTo(X(), Y(), X(), Y(), X(), Y());
        else ctx.closePath();
      }
    }
    /** Dessine un mot calé sur une largeur. Rend la hauteur des capitales (en px). */
    mot(ctx, mot, t, x, y, largeur, { hauteurMax = Infinity, voile = null } = {}) {
      const m = this.mesurer(mot, t);
      const s = Math.min(largeur / m.l, hauteurMax / this.d.cap);
      for (let i = 0; i < mot.length; i++) {
        if (mot[i] === " ") continue;
        const v = voile ? voile(i, mot.length) : { a: 1, dy: 0 };
        if (v.a <= 0.003) continue;
        ctx.globalAlpha = v.a; ctx.beginPath();
        this.lettre(ctx, mot[i], t[i], x + m.x[i] * s, y + (v.dy || 0) * s, s);
        ctx.fill("nonzero");
      }
      ctx.globalAlpha = 1;
      return s * this.d.cap;
    }
    /** Même mot en <path> SVG (pied de page, menu…). */
    svg(mot, t) {
      const m = this.mesurer(mot, t), f = (n) => Math.round(n * 1000) / 1; let d = "";
      const c = {
        moveTo: (x, y) => (d += `M${f(x)} ${f(y)}`), lineTo: (x, y) => (d += `L${f(x)} ${f(y)}`),
        quadraticCurveTo: (a, b, x, y) => (d += `Q${f(a)} ${f(b)} ${f(x)} ${f(y)}`),
        bezierCurveTo: (a, b, e, g, x, y) => (d += `C${f(a)} ${f(b)} ${f(e)} ${f(g)} ${f(x)} ${f(y)}`), closePath: () => (d += "Z"),
      };
      for (let i = 0; i < mot.length; i++) if (mot[i] !== " ") this.lettre(c, mot[i], t[i], m.x[i], 0, 1);
      return { d, l: m.l * 1000, cap: this.d.cap * 1000 };
    }
  }
  /** Le dégradé de largeur du signe : de l'étroit vers le large, comme un zoom. */
  Signe.zoom = (n, de = 0, a = 1, courbe = 1.1) => Array.from({ length: n }, (_, i) => borne(de + (a - de) * Math.pow(i / (n - 1), courbe)));
  /** Loupe : la lettre sous le doigt s'élargit, les autres se serrent. */
  Signe.loupe = (base, centre, force, portee = 0.13) => base.map((v, i) => {
    const k = (i + 0.5) / base.length, g = Math.exp(-Math.pow((k - centre) / portee, 2));
    return borne(v * (1 - force * 0.55) + force * g * 1.05);
  });
  window.Signe = Signe;
})();
