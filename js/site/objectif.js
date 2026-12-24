/* ============================================================
   L'OBJECTIF — une vraie mise au point, en direct, sur une photo.

   Chaque photo a sa « carte de profondeur » (gris clair = proche,
   gris foncé = loin), calculée une fois pour toutes. La carte
   graphique s'en sert pour flouter comme un objectif : ce qui est
   dans le plan de netteté est net, le reste devient flou, et les
   lumières s'ouvrent en ronds (bokeh).

   Trois passes : 1) flou d'objectif en taille réduite,
   2) adoucissement, 3) mélange avec la photo nette en pleine taille.
   Rien ne tourne quand rien ne bouge (batterie du téléphone).
   ============================================================ */
(function () {
  "use strict";

  const SOMMETS = `#version 300 es
  in vec2 p; out vec2 v;
  void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;

  // Outils communs : cadrage « cover », profondeur, rayon de flou (en fraction de la hauteur).
  const COMMUN = `
  uniform sampler2D uPhoto, uProf;
  uniform vec4 uCadre;      // décalage xy, échelle zw : écran -> photo
  uniform vec2 uTaille;     // taille de la cible, en pixels
  uniform float uPlan;      // profondeur nette (0 loin, 1 proche)
  uniform float uOuv;       // ouverture : force du flou
  uniform float uVoile;     // flou général (0 = photo normale, 1 = lumière pure)
  uniform float uNet;       // largeur de la zone nette
  uniform vec2 uVue;        // petit déplacement du point de vue (parallaxe)
  uniform vec4 uCarte;      // le tirage : centre xy, demi-taille zw, en pixels (z = 0 : toute la toile)
  uniform float uCoin, uFondu;   // rayon des coins, largeur du fondu vers la page
  float tirage(vec2 px){
    if (uCarte.z <= 0.) return 1.;
    vec2 q = abs(px-uCarte.xy)-uCarte.zw+uCoin;
    float d = min(max(q.x,q.y),0.)+length(max(q,0.))-uCoin;
    float a = uFondu > 1.5 ? 1.-smoothstep(-uFondu, 0., d) : clamp(.5-d, 0., 1.);
    return a;
  }
  vec2 versPhoto(vec2 e){ return uCadre.xy + vec2(e.x, 1.-e.y)*uCadre.zw; }
  float prof(vec2 uv){ return texture(uProf, abs(uv)).r; }
  vec2 decale(vec2 uv){ float d = prof(uv); return uv + uVue*(d-uPlan)*uCadre.zw; }
  float rayon(float d){ // cercle de confusion, 0..1
    float e = max(0., abs(d-uPlan)-uNet); e = e*e/(e+.06);   // départ en douceur : pas de marches dans le fond
    return clamp(e*uOuv + uVoile, 0., 1.);
  }
  float rayonSur(vec2 uv){ // sur un contour, la profondeur passe par toutes les valeurs : on évite le liseré net
    vec2 t = 1.6/vec2(textureSize(uProf,0));
    float a=prof(uv+vec2(t.x,0.)), b=prof(uv-vec2(t.x,0.)), c=prof(uv+vec2(0.,t.y)), d=prof(uv-vec2(0.,t.y));
    return max(rayon(prof(uv)), min(rayon(max(max(a,b),max(c,d))), rayon(min(min(a,b),min(c,d)))));
  }`;

  // Passe 1 : flou d'objectif. Spirale d'or, chaque échantillon ne compte que si son propre flou l'atteint.
  const FLOU = `#version 300 es
  precision highp float; in vec2 v; out vec4 o;
  ${COMMUN}
  uniform float uMax;       // rayon du plus grand flou présent, en pixels de la cible
  uniform float uPortee;    // ce même rayon, en cercle de confusion 0..1
  uniform float uEclat;     // force des ronds de lumière
  const int N = __N__;
  const float OR = 2.39996323;
  vec3 lin(vec3 c){ return c*c*(c*.305306+.682171)+c*.012523; }
  float igd(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056,.00583715)))); }
  void main(){
    vec2 uv0 = decale(versPhoto(v));
    float d0 = prof(uv0), r0 = rayon(d0);
    vec2 pas = uCadre.zw/uTaille;
    float texels = float(textureSize(uPhoto,0).x)*pas.x;
    float lod = max(0., log2(uMax*2.6/sqrt(float(N))*texels));
    float tourne = igd(gl_FragCoord.xy)*6.2831853;
    vec3 somme = vec3(0.); float poids = 0.; float devant = 0.;
    for(int i=0;i<N;i++){
      float r = sqrt((float(i)+.5)/float(N));
      float a = float(i)*OR + tourne;
      vec2 uv = uv0 + vec2(cos(a), -sin(a))*r*uMax*pas;
      float d = prof(uv);
      float c = rayon(d)/uPortee;
      float loin = step(d, d0-.03);
      c = mix(c, min(c, r0/uPortee*1.15), loin);      // le fond ne déborde pas sur un sujet net devant lui
      float w = smoothstep(r-.16, r+.04, c);
      vec3 s = lin(textureLod(uPhoto, abs(uv), lod).rgb);
      float l = max(s.r, max(s.g, s.b));
      float b = 1. + uEclat*smoothstep(.35, .95, l);  // les hautes lumières pèsent plus
      somme += s*w*b; poids += w*b;
      devant += w*step(d0+.03, d);                    // un premier plan flou qui passe devant
    }
    vec3 s0 = lin(textureLod(uPhoto, uv0, min(lod, 2.)).rgb);
    somme += s0*.5; poids += .5;
    o = vec4(sqrt(somme/poids), max(clamp(devant/float(N)*2.4, 0., 1.), step(uPlan, d0)*smoothstep(.02, .2, r0)));
  }`;

  // Passe 2 : mélange net / flou, texte géant derrière les gens, exposition.
  const FINAL = `#version 300 es
  precision highp float; in vec2 v; out vec4 o;
  ${COMMUN}
  uniform sampler2D uFlou, uSujet, uTexte; uniform vec4 uBoite;
  uniform float uMax, uTexteOn, uExpo, uGrain, uSombre; uniform vec2 uTailleFlou; uniform float uTemps;
  uniform vec3 uFond;       // couleur de la page autour du tirage
  uniform vec4 uBrut;       // photo brute : force, rayon déjà développé, centre xy (écran)
  uniform vec4 uBas;        // assombrissement du haut / bas (haut, bas, force haut, force bas)
  vec3 lin(vec3 c){ return c*c*(c*.305306+.682171)+c*.012523; }
  vec3 srgb(vec3 c){ return max(1.055*pow(max(c,0.), vec3(.416666667))-.055, 0.); }
  float alea(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
  void main(){
    vec2 uv = decale(versPhoto(v));
    vec3 net = lin(uv.y<0. ? textureLod(uPhoto, vec2(uv.x,-uv.y), 1.+min(5.,-uv.y*90.)).rgb : texture(uPhoto, uv).rgb);
    // petit adoucissement du flou (4 lectures) : pas de grain de l'échantillonnage
    vec2 t = 1.35/uTailleFlou;
    vec4 f = texture(uFlou, v)*.28 + (texture(uFlou, v+vec2(t.x,0.))+texture(uFlou, v-vec2(t.x,0.))+texture(uFlou, v+vec2(0.,t.y))+texture(uFlou, v-vec2(0.,t.y)))*.18;
    vec3 flou = f.rgb*f.rgb;
    float d = prof(uv);
    float c = rayonSur(uv);
    float m = max(smoothstep(.15, 1.6, c*uMax), f.a);
    vec3 col = mix(net, flou, clamp(m,0.,1.));
    if (uBrut.x > .001) {   // comme elle sort de l'appareil : plate, un peu grise ; les couleurs montent depuis le sujet
      vec2 k = (vec2(v.x,1.-v.y)-uBrut.zw)*vec2(uTaille.x/uTaille.y, 1.);
      float b = uBrut.x*smoothstep(uBrut.y-.34, uBrut.y+.06, length(k));
      vec3 plat = mix(vec3(dot(col, vec3(.2126,.7152,.0722))), col, .24);
      col = mix(col, (plat*.8+.07)*vec3(.98,1.,1.03), b);
    }
    // ambiance : le haut et le bas s'assombrissent pour que les textes se lisent
    float h = 1.-v.y;
    float omb = 1. - uBas.z*(1.-smoothstep(0., uBas.x, h)) ;
    omb *= 1. - uBas.w*smoothstep(1.-uBas.y, 1., h);
    col *= omb*uSombre;
    if (uTexteOn > .001) {
      vec2 b = (vec2(v.x, 1.-v.y)-uBoite.xy)/uBoite.zw;
      float a = b.y<0. || b.y>1. ? 0. : texture(uTexte, b).a*uTexteOn;
      // le bord du sujet est aussi flou que le sujet lui-même : les lettres passent derrière en douceur
      float ls = log2(1. + c*uMax*float(textureSize(uSujet,0).x)*uCadre.z/uTaille.x*1.4);
      float sujet = uv.y<0. ? 0. : textureLod(uSujet, uv, ls).r;
      a *= 1.-smoothstep(.22, .82, sujet);
      col = mix(col, vec3(.93,.93,.95), a);
    }
    col *= uExpo;
    vec3 s = srgb(col);
    s += (alea(v*uTaille+uTemps)-.5)*uGrain;
    float a = tirage(vec2(v.x, 1.-v.y)*uTaille);
    o = vec4(a < 1. ? mix(uFond, s, a) : s, 1.);
  }`;

  // Les lumières de la photo (étincelles, néons, soleil dans les feuilles) : des ronds qui grandissent avec le flou.
const RONDS_V = `#version 300 es
  layout(location=1) in vec4 aP;   // x, y, profondeur, force
  layout(location=2) in vec3 aC;
  precision highp float;
  ${COMMUN}
  uniform float uMax, uTemps, uPart;
  out vec2 q; out vec3 c; out float a, r, z;
  float h(float n){ return fract(sin(n)*43758.5453); }
  void main(){
    float d = aP.z, f = rayon(d), n = aP.x*91.7+aP.y*37.3;
    r = f*uMax*(.55+.75*h(n));
    vec2 s = (aP.xy - uCadre.xy)/uCadre.zw - uVue*(d-uPlan);
    s += vec2(sin(uTemps*.5+n*3.), cos(uTemps*.4+n*5.))*.012*f*f;
    int i = gl_VertexID%6;
    q = vec2((i==1||i==3||i==5) ? 1. : -1., (i==2||i==4||i==5) ? 1. : -1.);
    c = aC; z = d;
    // un rond étalé est moins lumineux ; un point net disparaît dans la photo ; plus c'est flou, moins on en garde
    float garde = step(h(n*1.7), mix(1., .5, smoothstep(.3, 1., f)));
    a = aP.w*smoothstep(2.5, 14., r)*mix(.8, .3, smoothstep(12., uMax, r))*uPart*garde;
    vec2 px = vec2(s.x, 1.-s.y)*2.-1.;
    gl_Position = vec4(px + q*(r+1.5)*2./uTaille, 0., 1.);
  }`;
  const RONDS_F = `#version 300 es
  precision highp float; in vec2 q; in vec3 c; in float a, r, z; out vec4 o;
  ${COMMUN}
  void main(){
    float l = length(q)*(r+1.5), bord = 1.-smoothstep(r-1.2, r+.8, l);
    float cercle = .6 + .4*smoothstep(.6, .97, l/max(r,1.));       // liseré plus clair, comme un vrai objectif
    vec2 uv = versPhoto(gl_FragCoord.xy/uTaille);
    float cache = smoothstep(.06, .16, prof(uv)-z)*(1.-smoothstep(.05, .5, rayonSur(uv)));   // caché par quelqu'un de net devant
    o = vec4(c*a*bord*cercle*(1.-cache)*tirage(vec2(gl_FragCoord.x, uTaille.y-gl_FragCoord.y)), 0.);
  }`;

  function compiler(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function programme(gl, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compiler(gl, gl.VERTEX_SHADER, SOMMETS));
    gl.attachShader(p, compiler(gl, gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }
  const charger = (src) => new Promise((ok, non) => {
    const i = new Image(); i.decoding = "async"; i.onload = () => ok(i); i.onerror = () => non(new Error("photo introuvable : " + src)); i.src = src;
  });

  class Objectif {
    /** toile : <canvas>. options : { eclat, maxFlou, echelle } */
    constructor(toile, options = {}) {
      this.toile = toile;
      this.o = Object.assign({ eclat: 5, maxFlou: 0.062, reduit: 0.5, taps: 72, net: 0.035, grain: 0.012, dprMax: 2, bas: [0.34, 0.5, 0.35, 0.55] }, options);
      const gl = toile.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: !!this.o.garder });
      if (!gl) throw new Error("webgl2 absent");
      this.gl = gl;
      this.etat = { plan: 0.5, ouv: 0, voile: 0, expo: 1, vueX: 0, vueY: 0, texte: 0, zoom: 1, sombre: 1, cx: 0.5, cy: 0.5, ronds: 1, temps: 0, carte: null, coin: 0, fondu: 0, fond: [0, 0, 0], brut: 0, front: 0, foyer: [0.5, 0.5], place: null, ombre: null };
      this.photos = new Map();
      this.actuelle = null;
      this.sale = false;
      this.visible = true;
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      // le flou et les ronds de lumière ne se préparent que si une scène s'en sert (c'est long sur un vieil ordinateur)
      this.pFinal = programme(gl, FINAL);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      this.faireRonds = () => {
        const p = gl.createProgram();
        gl.attachShader(p, compiler(gl, gl.VERTEX_SHADER, RONDS_V)); gl.attachShader(p, compiler(gl, gl.FRAGMENT_SHADER, RONDS_F));
        gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
        const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
        for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
        return { p, u };
      };
      this.vao = gl.createVertexArray(); this.vaoRonds = gl.createVertexArray(); this.bRonds = gl.createBuffer();
      gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(this.vaoRonds); gl.bindBuffer(gl.ARRAY_BUFFER, this.bRonds);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 0); gl.vertexAttribDivisor(1, 1);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 28, 16); gl.vertexAttribDivisor(2, 1);
      gl.bindVertexArray(this.vao);
      this.vide = this.texturePixel([0, 0, 0, 0]);
      this.tTexte = null;
      this.fbo = gl.createFramebuffer(); this.tFlou = gl.createTexture();
      toile.addEventListener("webglcontextlost", () => { this.perdu = true; if (this.siPerdu) this.siPerdu(); });
    }
    texturePixel(px) {
      const gl = this.gl, t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(px));
      return t;
    }
    texture(img, { mip = false, gris = false } = {}) {
      const gl = this.gl, t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gris ? gl.R8 : gl.RGBA, gris ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      return t;
    }
    /** Prépare une photo : { cle, photo, prof, sujet?, x, y } (x,y : point à garder dans le cadre) */
    async preparer(p) {
      if (this.photos.has(p.cle)) return this.photos.get(p.cle);
      const promesse = (async () => {
        const [i, d, s, j] = await Promise.all([charger(p.photo), charger(p.prof), p.sujet ? charger(p.sujet) : null, p.infos ? fetch(p.infos).then((r) => r.json()) : null]);
        // garde les niveaux de gris en mémoire : lire la profondeur sous le doigt
        const c = document.createElement("canvas"); c.width = 96; c.height = Math.max(1, Math.round(96 * d.naturalHeight / d.naturalWidth));
        const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(d, 0, 0, c.width, c.height);
        const g = x.getImageData(0, 0, c.width, c.height);
        return Object.assign({}, p, {
          l: i.naturalWidth, h: i.naturalHeight, lumieres: j ? j.lumieres : [],
          tPhoto: this.texture(i, { mip: true }), tProf: this.texture(d, { gris: true }),
          tSujet: s ? this.texture(s, { gris: true, mip: true }) : null,
          grille: { l: c.width, h: c.height, d: g.data },
        });
      })();
      this.photos.set(p.cle, promesse);
      const r = await promesse; this.photos.set(p.cle, r); return r;
    }
    montrer(p) {
      this.actuelle = p;
      const gl = this.gl, L = p.lumieres || []; this.nRonds = L.length;
      if (L.length) { gl.bindBuffer(gl.ARRAY_BUFFER, this.bRonds); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L.flatMap((i) => [i[0], i[1], i[5], i[6], i[2], i[3], i[4]])), gl.STATIC_DRAW); }
      this.redessiner();
    }
    /** Le mot géant : un <canvas> 2D (blanc sur transparent) ; boite = [x, y, largeur, hauteur] en fraction d'écran. */
    texte(canvas, boite = [0, 0, 1, 1]) {
      this.boite = boite;
      const gl = this.gl;
      if (!this.tTexte) this.tTexte = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.tTexte);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      this.redessiner();
    }
    taille() {
      const r = this.toile.getBoundingClientRect();
      const dpr = Math.min(this.o.dprMax, window.devicePixelRatio || 1);
      const l = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr)); this.dpr = l / Math.max(1, r.width);
      if (l !== this.toile.width || h !== this.toile.height) { this.toile.width = l; this.toile.height = h; this.fboPret = false; }
      return { l, h };
    }
    /** Cadrage « cover » : [x, y, largeur, hauteur] dans la photo (0..1). */
    cadre() {
      if (this.etat.place) { const [x, y, w, h] = this.etat.place, r = this.toile.width / (this.dpr || 1), t = this.toile.height / (this.dpr || 1); return [-x / w, -y / h, r / w, t / h]; }   // place : où tombe la photo entière, en pixels de la page
      const p = this.actuelle, { l, h } = { l: this.toile.width, h: this.toile.height }, e = this.etat;
      const rp = p.l / p.h, re = l / h;
      let w = 1, k = 1;
      if (re > rp) k = rp / re; else w = re / rp;
      w /= e.zoom; k /= e.zoom;
      const x = Math.min(1 - w, Math.max(0, (p.x ?? 0.5) - w / 2 + (e.cx - 0.5) * (1 - w)));
      const haut = -(p.haut || 0);
      const y = Math.min(1 - k, Math.max(haut, (p.y ?? 0.5) - k / 2 + (e.cy - 0.5) * (1 - k)));
      return [x, y, w, k];
    }
    /** Écran (0..1) -> photo (0..1) et l'inverse. */
    versPhoto(x, y) { const c = this.cadre(); return [c[0] + x * c[2], c[1] + y * c[3]]; }
    versEcran(x, y) { const c = this.cadre(); return [(x - c[0]) / c[2], (y - c[1]) / c[3]]; }
    /** Profondeur (0..1) sous un point de l'écran : moyenne d'un petit carré. */
    profondeur(x, y) {
      const [u, v] = this.versPhoto(x, y), g = this.actuelle.grille; let s = 0, n = 0;
      const cx = Math.round(u * (g.l - 1)), cy = Math.round(v * (g.h - 1));
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const a = Math.min(g.l - 1, Math.max(0, cx + i)), b = Math.min(g.h - 1, Math.max(0, cy + j));
        s += g.d[(b * g.l + a) * 4]; n++;
      }
      return s / n / 255;
    }
    redessiner() {
      if (this.sale || this.perdu || this.direct) return;
      this.sale = true;
      requestAnimationFrame(() => { this.sale = false; if (this.visible) this.dessiner(); else this.enAttente = true; });
    }
    regler(v) { Object.assign(this.etat, v); this.redessiner(); }
    dessiner() {
      const gl = this.gl, p = this.actuelle, e = this.etat;
      if (!p || !p.tPhoto || this.perdu) return;
      const { l, h } = this.taille();
      const dpr = Math.min(this.o.dprMax, window.devicePixelRatio || 1);
      // plus le flou est fort, plus on peut calculer petit (invisible, et bien plus rapide)
      const force = Math.min(1, e.voile + e.ouv * 0.5);
      const red = Math.min(1, (this.o.reduit / dpr) * (force > 0.5 ? 0.75 : 1));
      const fl = Math.max(2, Math.round(l * red)), fh = Math.max(2, Math.round(h * red));
      if (!this.fboPret || this.fl !== fl || this.fh !== fh) {
        gl.bindTexture(gl.TEXTURE_2D, this.tFlou);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fl, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tFlou, 0);
        this.fboPret = true; this.fl = fl; this.fh = fh; this.sig = "";
      }
      const cadre = this.cadre();
      gl.bindVertexArray(this.vao); gl.disable(gl.BLEND);
      const flouUtile = e.ouv > 0.001 || e.voile > 0.001;
      const commun = (pr, tl, th) => {
        gl.useProgram(pr.p);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.tPhoto); gl.uniform1i(pr.u.uPhoto, 0);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.tProf); gl.uniform1i(pr.u.uProf, 1);
        gl.uniform4fv(pr.u.uCadre, cadre); gl.uniform2f(pr.u.uTaille, tl, th);
        gl.uniform1f(pr.u.uPlan, e.plan); gl.uniform1f(pr.u.uOuv, e.ouv); gl.uniform1f(pr.u.uVoile, e.voile);
        gl.uniform1f(pr.u.uNet, this.o.net); gl.uniform2f(pr.u.uVue, e.vueX, e.vueY); carte(pr);
      };
      const k = this.dpr, carte = (pr) => { if (!pr.u.uCarte) return; const c = e.carte; gl.uniform4f(pr.u.uCarte, ...(c ? [(c[0] + c[2] / 2) * k, (c[1] + c[3] / 2) * k, c[2] / 2 * k, c[3] / 2 * k] : [0, 0, 0, 0])); gl.uniform1f(pr.u.uCoin, e.coin * k); gl.uniform1f(pr.u.uFondu, e.fondu * k); };
      const sig = [p.cle, fl, fh, e.plan, e.ouv, e.voile, e.vueX, e.vueY, ...cadre].join();
      if (flouUtile && sig !== this.sig) {
        this.sig = sig;
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, fl, fh);
        this.pFlou ||= programme(gl, FLOU.replace("__N__", String(this.o.taps)));
        commun(this.pFlou, fl, fh);
        const portee = Math.max(0.02, Math.min(1, e.voile + e.ouv * Math.max(0, Math.max(e.plan, 1 - e.plan) - this.o.net)));
        gl.uniform1f(this.pFlou.u.uMax, portee * this.o.maxFlou * Math.max(fh, fl * 0.62)); gl.uniform1f(this.pFlou.u.uPortee, portee); gl.uniform1f(this.pFlou.u.uEclat, this.o.eclat);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, l, h);
      commun(this.pFinal, l, h);
      const u = this.pFinal.u;
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.tFlou); gl.uniform1i(u.uFlou, 2);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, p.tSujet || this.vide); gl.uniform1i(u.uSujet, 3);
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.tTexte || this.vide); gl.uniform1i(u.uTexte, 4);
      gl.uniform1f(u.uMax, flouUtile ? this.o.maxFlou * Math.max(h, l * 0.62) : 0); gl.uniform2f(u.uTailleFlou, fl, fh);
      gl.uniform1f(u.uTexteOn, this.tTexte ? e.texte : 0); gl.uniform4fv(u.uBoite, this.boite || [0, 0, 1, 1]); gl.uniform1f(u.uExpo, e.expo); gl.uniform1f(u.uGrain, this.o.grain);
      gl.uniform1f(u.uSombre, e.sombre); gl.uniform1f(u.uTemps, 0); gl.uniform4fv(u.uBas, e.ombre || p.bas || this.o.bas);
      gl.uniform3fv(u.uFond, e.fond); gl.uniform4f(u.uBrut, e.brut, e.front, e.foyer[0], e.foyer[1]);
      if (e.carte) {   // on ne calcule que le tirage ; autour, la couleur de la page
        const c = e.carte, x = Math.floor(c[0] * k) - 2, y = Math.floor(c[1] * k) - 2, w = Math.ceil(c[2] * k) + 4, z = Math.ceil(c[3] * k) + 4;
        gl.clearColor(...e.fond, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); gl.scissor(x, h - y - z, Math.max(0, w), Math.max(0, z));
      }
      if (!e.carte || Math.min(e.carte[2], e.carte[3]) > 1.5) gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
      if (this.nRonds && flouUtile && e.ronds > 0.01) {
        const r = (this.pRonds ||= this.faireRonds()); gl.useProgram(r.p); gl.bindVertexArray(this.vaoRonds); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE_MINUS_DST_COLOR, gl.ONE);
        gl.activeTexture(gl.TEXTURE1); gl.uniform1i(r.u.uProf, 1);
        gl.uniform4fv(r.u.uCadre, cadre); gl.uniform2f(r.u.uTaille, l, h); gl.uniform1f(r.u.uPlan, e.plan); gl.uniform1f(r.u.uOuv, e.ouv); gl.uniform1f(r.u.uVoile, e.voile);
        gl.uniform1f(r.u.uNet, this.o.net); gl.uniform2f(r.u.uVue, e.vueX, e.vueY); gl.uniform1f(r.u.uMax, this.o.maxFlou * Math.max(h, l * 0.62)); gl.uniform1f(r.u.uTemps, e.temps); gl.uniform1f(r.u.uPart, e.ronds * e.expo); carte(r);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, this.nRonds);
        gl.disable(gl.BLEND); gl.bindVertexArray(this.vao);
      }
      if (this.apresDessin) this.apresDessin();
    }
    /** Mesure la fluidité et allège tout seul sur un appareil lent. */
    alleger(mini = 1) { this.o.reduit = Math.max(0.28, this.o.reduit * 0.72); this.o.dprMax = Math.max(mini, this.o.dprMax * 0.8); this.sig = ""; this.redessiner(); }
    surveiller() {
      new IntersectionObserver((es) => { this.visible = es[es.length - 1].isIntersecting; if (this.visible && this.enAttente) { this.enAttente = false; this.dessiner(); } }, { rootMargin: "20%" }).observe(this.toile);
      new ResizeObserver(() => this.redessiner()).observe(this.toile);
      return this;
    }
  }
  window.Objectif = Objectif;
})();
