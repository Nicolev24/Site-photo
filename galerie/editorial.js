/* Galerie client « éditoriale » (maquette décembre 2026) : petites touches de mise en page
   ajoutées par-dessus galerie/app.js, sans changer son fonctionnement.
   - le « & » des prénoms en italique ;
   - les parties numérotées comme des chapitres, et le titre du chapitre au-dessus des photos ;
   - les photos apparaissent en douceur quand elles arrivent à l'écran. */
(function () {
  const $ = (s) => document.querySelector(s);
  // Maquette : 3 directions à comparer (?style=a|b|c), « a » par défaut.
  // Style retenu par Nicolas le 8 décembre 2026 : « d » (esprit Pixieset). Les autres restent visibles dans le labo (?style=a|b|c).
  const params = new URLSearchParams(location.search);
  const style = (params.get("style") || "d").toLowerCase();
  // Seulement dans une galerie (lien avec ?g=) : la liste « Vos shootings » garde son apparence.
  if (params.get("g")) document.documentElement.classList.add("ed-" + (["a", "b", "c", "d"].includes(style) ? style : "d"));

  // « Léa & Thomas » → « Léa <em>&</em> Thomas »
  function nomEditorial() {
    const h = $("#couverture-nom");
    if (!h || h.dataset.ed || !h.textContent.includes("&")) return;
    const parts = h.textContent.split("&");
    h.textContent = "";
    parts.forEach((p, i) => {
      if (i) {
        const et = document.createElement("span");
        et.className = "ed-et";
        et.textContent = "&";
        h.appendChild(et);
      }
      h.appendChild(document.createTextNode(p));
    });
    h.dataset.ed = "1";
  }

  // Chapitres
  const chapitre = document.createElement("header");
  chapitre.className = "ed-chapitre";
  chapitre.hidden = true;
  chapitre.innerHTML = '<span class="ed-chapitre-num"></span><h2 class="ed-chapitre-titre"></h2><span class="ed-chapitre-compte"></span>';

  function chapitres() {
    const nav = $("#parties-barre");
    if (!nav) return;
    if (!chapitre.isConnected) {
      const notes = $("#galerie-notes");
      (notes || nav).after(chapitre);
    }
    const boutons = Array.from(nav.querySelectorAll("button[data-partie]"));
    boutons.forEach((b, i) => {
      if (b.querySelector(".ed-num")) return;
      const num = document.createElement("span");
      num.className = "ed-num";
      num.textContent = b.dataset.partie === "_toutes" ? "" : String(i + 1).padStart(2, "0");
      if (num.textContent) b.prepend(num);
    });
    const actif = boutons.find((b) => b.getAttribute("aria-pressed") === "true");
    if (nav.hidden || !actif) {
      if (!chapitre.hidden) chapitre.hidden = true;
      return;
    }
    const i = boutons.indexOf(actif);
    const nom = Array.from(actif.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
    const n = (actif.querySelector("small") || {}).textContent || "";
    // On ne touche au texte que s'il change (sinon l'observateur se relancerait sans fin).
    const textes = [
      [".ed-chapitre-num", actif.dataset.partie === "_toutes" ? "LA GALERIE" : `CHAPITRE ${String(i + 1).padStart(2, "0")}`],
      [".ed-chapitre-titre", nom],
      [".ed-chapitre-compte", n ? `${n} photo${Number(n) > 1 ? "s" : ""}` : ""],
    ];
    textes.forEach(([sel, t]) => {
      const el = chapitre.querySelector(sel);
      if (el.textContent !== t) el.textContent = t;
    });
    if (chapitre.hidden) chapitre.hidden = false;
  }

  // Apparition des photos
  const vues = "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entrees) =>
          entrees.forEach((e) => {
            if (!e.isIntersecting) return;
            const t = e.target;
            t.style.transitionDelay = `${(Number(t.style.order) % 3) * 90}ms`;
            t.classList.add("ed-vu");
            vues.unobserve(t);
          }),
        { rootMargin: "0px 0px -6% 0px" }
      )
    : null;
  function photos() {
    // La grille des 3 directions est une vraie grille (rangées égales) : on remet les photos
    // dans l'ordre de lecture (app.js les répartit en colonnes : 1re colonne, 2e colonne…).
    document.querySelectorAll(".g-col").forEach((col, c, cols) => {
      Array.from(col.children).forEach((t, k) => {
        const ordre = String(k * cols.length + c);
        if (t.style.order !== ordre) t.style.order = ordre;
        // Direction A : rythme 1 · 2 · 3 (une grande, deux moyennes, trois carrées).
        const r = (k * cols.length + c) % 6;
        const rang = r === 0 ? "ed-r1" : r < 3 ? "ed-r2" : "ed-r3";
        if (!t.classList.contains(rang)) {
          t.classList.remove("ed-r1", "ed-r2", "ed-r3");
          t.classList.add(rang);
        }
      });
    });
    document.querySelectorAll(".galerie-client-tile:not(.ed-suivie)").forEach((t) => {
      t.classList.add("ed-suivie");
      if (vues) vues.observe(t);
      else t.classList.add("ed-vu");
    });
  }

  // Direction D (esprit Pixieset) : une barre blanche collée en haut, avec le nom de la
  // galerie, les parties et les outils (favoris, sélection, téléchargement).
  function barrePixieset() {
    if (style !== "d" || !params.get("g")) return;
    const outils = $("#favoris-barre");
    const parties = $("#parties-barre");
    if (!outils || $(".px-barre")) return;
    const barre = document.createElement("div");
    barre.className = "px-barre";
    barre.innerHTML = '<div class="px-ligne"><span class="px-nom"></span><div class="px-outils"></div></div>';
    outils.before(barre);
    barre.querySelector(".px-outils").appendChild(outils);
    if (parties) barre.appendChild(parties);
    // Sur téléphone, « Mes favoris » devient « ♥ 0 » : le nom de la galerie garde sa place.
    const fav = $("#filtre-favoris");
    const compte = $("#favoris-compte");
    if (fav && compte && !fav.querySelector(".px-mot")) {
      fav.textContent = "";
      fav.insertAdjacentHTML("beforeend", '<span class="px-coeur">♥</span><span class="px-mot"> Mes favoris</span> <span class="px-par">(</span>');
      fav.appendChild(compte);
      fav.insertAdjacentHTML("beforeend", '<span class="px-par">)</span>');
    }
  }
  function nomBarre() {
    const nom = $(".px-nom");
    const h = $("#couverture-nom");
    if (nom && h && nom.textContent !== h.textContent) nom.textContent = h.textContent;
    const barre = $(".px-barre");
    const outils = $("#favoris-barre");
    if (barre && outils && barre.hidden !== outils.hidden) barre.hidden = outils.hidden;
  }

  const maj = () => {
    barrePixieset();
    nomBarre();
    nomEditorial();
    chapitres();
    photos();
  };
  new MutationObserver(maj).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-pressed", "hidden"] });
  // Les tuiles reçoivent leur ordre via « style » : ne pas observer cet attribut (boucle).
  document.addEventListener("DOMContentLoaded", maj);
})();
