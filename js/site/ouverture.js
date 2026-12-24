/* ============================================================
   L'OUVERTURE — une photo nette, tout de suite.
   La photo est une simple image. Le nom est dessiné une seule fois
   par-dessus, et passe derrière les gens grâce à leur découpe.
   Rien ne se calcule ensuite : ni flou, ni suivi de la souris
   (demande de Nicolas, 24 décembre 2026 : « la toute première
   photo doit être nette »).
   ============================================================ */
(function () {
  "use strict";
  const F = window.F, { $, borne, mix } = F;

  // x, y, haut : cadrage. trou, tete : place de la tête, pour le nom. ombre : [haut, bas, force haut, force bas]
  const VUES = {
    particuliers: { cle: "etincelles", l: 2264, h: 1508, alt: "Première danse des mariés entre deux fontaines d'étincelles", trou: [0.302, 0.4], tete: 0.135, y: 0.52, tel: 0.3, ombre: [0.3, 0.52, 0.34, 0.74], ombreTel: [0.3, 0.66, 0.3, 0.9], nomY: 0.103 },
    commerces: { cle: "salon", l: 2264, h: 1508, alt: "Un barbier au travail dans son salon, sous des néons hexagonaux", trou: [0.335, 0.425], tete: 0.255, y: 0.46, tel: 0.36, ombre: [0.42, 0.55, 0.5, 0.78], ombreTel: [0.5, 0.62, 0.52, 0.88], nomY: 0.15 },
  };
  const charger = (src) => new Promise((ok, non) => { const i = new Image(); i.decoding = "async"; i.onload = () => ok(i); i.onerror = non; i.src = src; });
  const doux = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  /** La découpe est en gris (blanc = quelqu'un) : on la passe en transparence, une fois. */
  const decoupes = {};
  const decoupe = (cle) => (decoupes[cle] ||= charger(`${F.racine}scenes/${cle}-sujet.webp`).then((i) => {
    const c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0);
    const p = x.getImageData(0, 0, c.width, c.height), d = p.data; for (let k = 0; k < d.length; k += 4) d[k + 3] = 255 * doux(0.22, 0.82, d[k] / 255); x.putImageData(p, 0, 0); return c;
  }).catch(() => null));

  /** L'ombre du haut et du bas, pour lire les textes. */
  const ombre = ([h, b, fh, fb]) => `linear-gradient(${Array.from({ length: 21 }, (_, i) => { const y = i / 20, o = (1 - fh * (1 - doux(0, h, y))) * (1 - fb * doux(1 - b, 1, y)); return `rgba(0,0,0,${(1 - Math.pow(o, 0.4545)).toFixed(3)}) ${i * 5}%`; }).join(",")})`;

  F.ouverture = async (sec) => {
    const dedans = $(".volet-int", sec), nomToile = $(".nom", sec); let signe = null, tour = 0;
    dedans.style.opacity = 0; try { signe = await F.signe(); } catch (e) {}

    /* ---------- Où tombent la photo et le nom ---------- */
    function composer(vue) {
      const L = sec.clientWidth, H = sec.clientHeight, large = L / H > 1.05, m = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--m")) || (L < 900 ? 16 : borne(L * 0.021, 16, 34)), rp = vue.l / vue.h, re = L / H, k = re > rp ? rp / re : 1, w = re > rp ? 1 : re / rp;
      let x = 0.5, y = vue.y, haut = 0; const lignes = [];
      if (signe) {
        const Z = window.Signe.zoom, cap = signe.d.cap, dec = (t, v) => t.map((q) => borne(q + v)), mes = (mot, t) => signe.mesurer(mot, t).l;
        const ajuster = (mot, base, large) => { let a = -1, b = 1; for (let i = 0; i < 26; i++) { const q = (a + b) / 2; if (mes(mot, dec(base, q)) < large) a = q; else b = q; } return dec(base, (a + b) / 2); };
        if (large) {   // le nom s'ouvre autour de la tête
          const x0 = borne(0.5 - w / 2, 0, 1 - w), g = ((vue.trou[0] - x0) / w) * L, d = ((vue.trou[1] - x0) / w) * L, r = L * 0.013, W1 = g + r - m, W2 = L - m - (d - r), l1 = (v) => mes("Nicolas", Array(7).fill(v)), l2 = (v) => mes("Leveugle", Array(8).fill(v));
          const s = Math.min(Math.max(W2 / l2(0.86), W1 / l1(1), W2 / l2(1)), W1 / l1(0), W2 / l2(0), (H * 0.27) / cap), ly = Math.max(74, H * vue.nomY) + cap * s;
          lignes.push({ mot: "Nicolas", s, x: m, y: ly, t: ajuster("Nicolas", Z(7, 0, 0.12), W1 / s) }, { mot: "Leveugle", s, x: L - m - W2, y: ly, t: ajuster("Leveugle", Z(8, 0.7, 1), W2 / s) });
        } else {
          const W = L - 2 * m, t1 = Z(7, 0.1, 0.52), t2 = Z(8, 0.5, 1), s1 = W / mes("Nicolas", t1), s2 = W / mes("Leveugle", t2), y1 = 62 + cap * s1, y2 = y1 + cap * s2 + 13;
          lignes.push({ mot: "Nicolas", s: s1, x: m, y: y1, t: t1 }, { mot: "Leveugle", s: s2, x: m, y: y2, t: t2 });
          haut = borne((y2 - cap * s2 * 0.34) / H - vue.tete, 0, 0.17);   // la tête arrive au bas du nom : on descend la photo juste ce qu'il faut
        }
      }
      if (!large) { x = vue.tel; y = 0.5 - haut; }
      const px = borne(x - w / 2, 0, 1 - w), py = Math.min(1 - k, Math.max(-haut, y - k / 2));
      return { L, H, lignes, ombre: large ? vue.ombre : vue.ombreTel, photo: { l: L / w, h: H / k, x: (-px / w) * L, y: (-py / k) * H } };
    }
    function poser(vue, img, masque) {
      const p = composer(vue), f = p.photo, vues = [img, img.reflet]; vues.forEach((e) => { e.style.width = f.l + "px"; e.style.height = f.h + "px"; });
      img.style.transform = `translate(${f.x}px, ${f.y}px)`; img.reflet.hidden = f.y < 0.5; img.reflet.style.transform = `translate(${f.x}px, ${f.y - f.h + 1}px) scaleY(-1)`;   // sur téléphone, le haut se prolonge en miroir, derrière le nom
      $(".ombre", sec).style.background = ombre(p.ombre);
      const d = Math.min(2, devicePixelRatio || 1), c = nomToile, bas = Math.min(p.H, Math.max(...p.lignes.map((l) => l.y + l.s * 0.3), 2)); c.width = Math.round(p.L * d); c.height = Math.round(bas * d); c.style.height = bas + "px"; if (!signe) return;
      const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = "#f0f0f3"; p.lignes.forEach((l) => signe.mot(g, l.mot, l.t, l.x, l.y, signe.mesurer(l.mot, l.t).l * l.s));
      if (masque) { g.globalCompositeOperation = "destination-out"; g.imageSmoothingQuality = "high"; g.drawImage(masque, f.x, f.y, f.l, f.h); g.globalCompositeOperation = "source-over"; }
    }

    /* ---------- Afficher une vue ; un simple fondu quand on change de public ---------- */
    let ici = null;
    async function montrer(u) {
      const t = ++tour, vue = VUES[u], bloc = document.createElement("div"), img = document.createElement("img"), reflet = document.createElement("img");
      img.alt = vue.alt; reflet.alt = ""; img.fetchPriority = "high"; img.src = reflet.src = `${F.racine}scenes/${vue.cle}.webp`; img.reflet = reflet; bloc.className = "vue"; bloc.append(reflet, img);
      const [masque] = await Promise.all([decoupe(vue.cle), img.decode().catch(() => {})]); if (t !== tour) return;
      const vieux = ici?.bloc; dedans.insertBefore(bloc, $(".ombre", sec)); ici = { vue, img, masque, bloc }; poser(vue, img, masque);
      if (vieux) { if (F.calme) vieux.remove(); else { [bloc, nomToile].forEach((e) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: "ease-out" })); setTimeout(() => vieux.remove(), 460); } }
    }
    await montrer(F.univers());
    dedans.style.opacity = ""; if (!F.calme) dedans.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: "ease-out" });
    F.montrer(sec); sec.classList.add("prete"); $(".socle")?.classList.remove("attend");
    F.surUnivers(montrer);
    let l0 = innerWidth, h0 = innerHeight, id = 0; addEventListener("resize", () => { if (innerWidth === l0 && Math.abs(innerHeight - h0) < 130 && F.tel()) return; l0 = innerWidth; h0 = innerHeight; cancelAnimationFrame(id); id = requestAnimationFrame(() => ici && poser(ici.vue, ici.img, ici.masque)); });
  };
})();
