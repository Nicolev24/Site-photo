/* ============================================================
   LA VOLANTE — un sujet détaché de sa photo, qui flotte.

   Une découpe (couleur + transparence) est posée sur une fine
   toile de points : elle tourne, se courbe et ondule comme une
   vraie feuille, passe du flou au net comme dans un objectif, et
   porte son ombre et sa lumière sur la page.
   Se dessine par-dessus la photo de « l'Objectif », même toile.
   ============================================================ */
(function () {
  "use strict";
  const NX = 34, NY = 38;                     // finesse de la toile

  const V = `#version 300 es
  in vec2 g;
  uniform vec2 uTaille, uDim, uPivot, uPos;   // écran, taille du sujet, point d'attache (0..1), sa place à l'écran (pixels)
  uniform mat3 uTourne; uniform vec4 uForme;  // courbure x, courbure y, ondulation, temps
  uniform float uMarge, uLoin;
  out vec2 uv; out vec3 n;
  vec3 plier(vec2 p){                         // p : -0.5..0.5 autour du centre
    vec2 h = p; p = p/(1.+pow(abs(p)*1.55, vec2(6.))*.5);   // au-delà du bord, la courbure s'arrête
    float z = uForme.x*p.x*p.x*1.6 + uForme.y*p.y*p.y*1.6 + uForme.x*.7*p.x*p.y
            + uForme.z*(sin(uForme.w*1.7+p.x*5.2+p.y*2.1)*.022 + sin(uForme.w*1.1-p.y*4.4)*.016);
    return vec3(h*uDim, z*uDim.x);
  }
  void main(){
    uv = mix(vec2(-uMarge), vec2(1.+uMarge), g);
    vec2 p = uv-.5; float e = .012;
    vec3 a = plier(p), o = plier(uPivot-.5);
    n = normalize(uTourne*cross(plier(p+vec2(e,0.))-a, plier(p+vec2(0.,e))-a));
    vec3 q = uTourne*(a-o);
    float w = 1.-q.z/uLoin;
    vec2 s = uPos + q.xy/w;
    vec2 k = s/uTaille*2.-1.;
    gl_Position = vec4(k.x*w, -k.y*w, 0., w);
  }`;

  const F = `#version 300 es
  precision highp float; in vec2 uv; in vec3 n; out vec4 o;
  uniform sampler2D uTex; uniform vec2 uTexels;    // taille de la découpe, en points
  uniform float uFlou;       // rayon du flou, en points de la découpe
  uniform vec4 uTeinte;      // ombre / halo : couleur + force (force < 0 : le sujet lui-même)
  uniform float uOmbrage, uAlpha, uLum, uBlanc; uniform vec2 uBas;    // fondu du bas (buste)
  float igd(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056,.00583715)))); }
  uniform int uN;
  // au-delà de la découpe : rien (sinon les bords s'étirent en traînées)
  vec4 lire(vec2 q, float lod){ vec2 t = exp2(lod)/uTexels, k = clamp((.5-abs(q-.5))/t+.5, 0., 1.); return textureLod(uTex, q, lod)*k.x*k.y; }
  void main(){
    vec4 c;
    if (uFlou < .6) c = texture(uTex, uv, -.6);
    else {
      float N = float(uN), lod = max(0., log2(uFlou*2.6/sqrt(N))), t = igd(gl_FragCoord.xy)*6.2831853; vec4 s = vec4(0.);
      for (int i=0;i<uN;i++){
        float r = sqrt((float(i)+.5)/N), a = float(i)*2.39996323+t;
        s += lire(uv+vec2(cos(a),sin(a))*r*uFlou/uTexels, lod)*(1.25-.5*r);     // un peu plus dense au centre : bords fondus
      }
      c = s/N*1.09;
    }
    float bas = uBas.y > uBas.x ? 1.-smoothstep(uBas.x, uBas.y, uv.y) : 1.;
    if (uTeinte.a >= 0.) { float a = c.a*uTeinte.a*bas; o = vec4(uTeinte.rgb*a, a); return; }
    // lumière : la feuille est éclairée par derrière, elle s'allume quand elle nous fait face
    vec3 m = normalize(n); if (m.z < 0.) m = -m;
    float l = dot(m, normalize(vec3(.34,-.52,.8)));
    vec3 col = c.rgb*mix(1., .5+.62*max(l,0.)+.16*pow(max(l,0.),6.), uOmbrage);
    col += c.rgb*c.rgb*pow(max(dot(m, normalize(vec3(-.42,-.3,.86))),0.), 22.)*.34*uOmbrage;
    col *= uLum; float m1 = max(col.r, max(col.g, col.b)); col *= min(1., c.a/max(m1, 1e-4));       // plus de lumière, sans changer de teinte
    col = mix(col, vec3(1.,.95,.86)*c.a, uBlanc*smoothstep(.35, 1.05, c.a));            // le cœur d'une lumière est presque blanc
    o = vec4(col, c.a)*uAlpha*bas;
  }`;

  function programme(gl) {
    const s = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(); gl.attachShader(p, s(gl.VERTEX_SHADER, V)); gl.attachShader(p, s(gl.FRAGMENT_SHADER, F)); gl.bindAttribLocation(p, 0, "g"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }
  /** Rotation : autour de x (hoche), y (tourne), z (penche), en degrés. Rangée par colonnes pour la carte graphique. */
  const matrice = (rx, ry, rz) => {
    const d = Math.PI / 180, [a, b, c] = [rx * d, ry * d, rz * d], ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    // z puis y puis x
    const m = [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa, sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa, -sb, cb * sa, cb * ca];
    return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
  };

  class Volante {
    constructor(gl) {
      this.gl = gl; this.pr = programme(gl); this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
      const g = [], t = [];
      for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) g.push(i / NX, j / NY);
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; t.push(a, a + 1, b, a + 1, b + 1, b); }
      const bs = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bs); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const bi = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(t), gl.STATIC_DRAW); this.n = t.length; gl.bindVertexArray(null);
    }
    async charger(src) {
      const i = await new Promise((ok, non) => { const x = new Image(); x.decoding = "async"; x.onload = () => ok(x); x.onerror = () => non(new Error("découpe introuvable : " + src)); x.src = src; });
      const gl = this.gl; this.tex = gl.createTexture(); this.l = i.naturalWidth; this.h = i.naturalHeight;
      gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return this;
    }
    /** Où tombe un point du sujet (0..1) par rapport à son attache, une fois tourné : pour garder le centre en place. */
    static decalage(point, pivot, dim, r) { const m = matrice(...r), x = (point[0] - pivot[0]) * dim[0], y = (point[1] - pivot[1]) * dim[1]; return [m[0] * x + m[3] * y, m[1] * x + m[4] * y]; }
    /** e : { pos, dim, pivot, tourne:[rx,ry,rz], courbe:[x,y], onde, temps, flou (px de la page), alpha, ombrage, bas, ombre:{x,y,flou,force,couleur}, halo:{…} } — tailles en pixels de la page. */
    dessiner(e, dpr) {
      const gl = this.gl, u = this.pr.u, L = this.gl.canvas.width, H = this.gl.canvas.height; if (!this.tex || e.alpha <= 0.003) return;
      gl.useProgram(this.pr.p); gl.bindVertexArray(this.vao); gl.viewport(0, 0, L, H); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.uniform1i(u.uTex, 5);
      gl.uniform2f(u.uTaille, L, H); gl.uniform2f(u.uPivot, ...e.pivot); gl.uniform2f(u.uTexels, this.l, this.h); gl.uniform1f(u.uLoin, Math.max(L, H) * 1.5);
      gl.uniformMatrix3fv(u.uTourne, false, matrice(...e.tourne)); gl.uniform4f(u.uForme, e.courbe[0], e.courbe[1], e.onde, e.temps); gl.uniform2f(u.uBas, ...(e.bas || [0, 0]));
      const passe = (x, y, k, flou, teinte, alpha = 1, n = 22) => {
        const rayon = flou / (e.dim[0] * k) * this.l;      // px de la page -> points de la découpe
        gl.uniform1f(u.uMarge, Math.min(0.9, rayon / this.l * 1.05 + 0.02)); gl.uniform2f(u.uDim, e.dim[0] * k * dpr, e.dim[1] * k * dpr); gl.uniform2f(u.uPos, (e.pos[0] + x) * dpr, (e.pos[1] + y) * dpr);
        gl.uniform1f(u.uFlou, rayon); gl.uniform4f(u.uTeinte, ...teinte); gl.uniform1f(u.uOmbrage, e.ombrage); gl.uniform1f(u.uAlpha, alpha); gl.uniform1i(u.uN, flou < 14 ? 40 : n); gl.uniform1f(u.uLum, e.lum || 1); gl.uniform1f(u.uBlanc, e.blanc || 0);
        gl.drawElements(gl.TRIANGLES, this.n, gl.UNSIGNED_SHORT, 0);
      };
      if (e.ombre && e.ombre.force > 0.004) passe(e.ombre.x, e.ombre.y, e.ombre.k || 1, Math.hypot(e.ombre.flou, e.flou), [...(e.ombre.couleur || [0.06, 0.04, 0.03]), e.ombre.force], 1, 16);
      if (e.halo && e.halo.force > 0.004) passe(0, 0, 1, e.halo.flou, [0, 0, 0, -1], e.halo.force, 16);
      passe(0, 0, 1, e.flou, [0, 0, 0, -1], e.alpha);
      gl.disable(gl.BLEND); gl.bindVertexArray(null);
    }
  }
  window.Volante = Volante;
})();
