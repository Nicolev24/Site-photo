/* MAQUETTE « Refonte éditoriale » — repère les titres en police de titres
   et les petits libellés en capitales, pour leur appliquer la nouvelle typo. */
(function () {
  document.documentElement.classList.add("refonte");
  function marquer() {
    document.querySelectorAll("h1,h2,h3,h4,legend,strong,span,a,p,div,button,li").forEach(function (el) {
      if (el.dataset.rf) return;
      if (!el.firstChild || !el.textContent.trim()) return;
      // seulement les éléments qui portent eux-mêmes du texte
      var aTexte = false;
      for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.textContent.trim()) { aTexte = true; break; }
      if (!aTexte && !/^H[1-4]$/.test(el.tagName)) return;
      var cs = getComputedStyle(el);
      var fam = cs.fontFamily;
      if (/Cormorant|Instrument/.test(fam)) {
        el.classList.add("r-serif");
        el.dataset.rf = "1";
        if (/^H[12]$/.test(el.tagName) && "IntersectionObserver" in window) {
          el.classList.add("r-montee");
          io.observe(el);
        }
      } else if (cs.textTransform === "uppercase" && parseFloat(cs.fontSize) < 15) {
        el.classList.add("r-sans-maj");
        el.dataset.rf = "1";
      }
    });
  }
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("r-vu"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" }) : null;
  var t = null;
  function planifier() { clearTimeout(t); t = setTimeout(marquer, 60); }
  document.addEventListener("DOMContentLoaded", function () {
    marquer();
    new MutationObserver(planifier).observe(document.body, { childList: true, subtree: true });
  });
})();
