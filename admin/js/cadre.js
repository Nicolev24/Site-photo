/* ============================================================
   ADMIN — le cadre commun aux deux admins (site et galeries) : icônes, messages, menu, fond.
   ============================================================ */
(function () {
  "use strict";
  const A = (window.A = window.A || {}), F = window.F, { $, $$ } = F, S = window.Lumiere;

  /* ---------- Icônes : un trait, des bouts ronds ---------- */
  const I = {
    tableau: '<rect x="3.5" y="3.5" width="7" height="8.5" rx="2.4"/><rect x="13.5" y="3.5" width="7" height="5" rx="2.2"/><rect x="13.5" y="11.5" width="7" height="9" rx="2.4"/><rect x="3.5" y="15" width="7" height="5.5" rx="2.2"/>',
    visites: '<path d="M3.5 17.5 9 11.5l4 3.5 7.5-8.5"/><path d="M15.5 6.5h5v5"/>', accueil: '<path d="M4 10.5 12 4l8 6.5V18a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18Z"/><path d="M9.5 20.5v-5a2.5 2.5 0 0 1 5 0v5"/>',
    travail: '<rect x="3.5" y="5" width="17" height="14.5" rx="3.5"/><circle cx="9" cy="10.5" r="1.6"/><path d="m4.5 17 4.5-3.8 3 2.3 3.5-3.5 4.5 4"/>', tarifs: '<path d="M12.6 3.5h5.4A2.5 2.5 0 0 1 20.5 6v5.4a2.5 2.5 0 0 1-.7 1.8l-6.6 6.6a2.5 2.5 0 0 1-3.6 0l-5.4-5.4a2.5 2.5 0 0 1 0-3.6l6.6-6.6a2.5 2.5 0 0 1 1.8-.7Z"/><circle cx="15.8" cy="8.2" r="1.3"/>',
    moi: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20c.8-3.8 3.8-5.5 7.5-5.5s6.7 1.7 7.5 5.5"/>', contact: '<rect x="3.5" y="5" width="17" height="14" rx="3.5"/><path d="m4.5 8 7.5 5.5L19.5 8"/>', textes: '<path d="M6.5 3.5h7l5 5V18a2.5 2.5 0 0 1-2.5 2.5H6.5A2.5 2.5 0 0 1 4 18V6a2.5 2.5 0 0 1 2.5-2.5Z"/><path d="M8 12.5h7M8 16h5"/>',
    galeries: '<path d="M12 20 4.9 13a4.7 4.7 0 0 1 6.6-6.7l.5.5.5-.5a4.7 4.7 0 0 1 6.6 6.7Z"/>', photos: '<path d="M4 9a2.5 2.5 0 0 1 2.5-2.5H8l1.2-2h5.6l1.2 2h1.5A2.5 2.5 0 0 1 20 9v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17Z"/><circle cx="12" cy="13" r="3.5"/>', reglages: '<path d="M4 7.5h9M17.5 7.5H20M4 16.5h2.5M11 16.5h9"/><circle cx="15.2" cy="7.5" r="2.3"/><circle cx="8.7" cy="16.5" r="2.3"/>',
    vues: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>', sortir: '<path d="M10 4H7a2.5 2.5 0 0 0-2.5 2.5v11A2.5 2.5 0 0 0 7 20h3M15.5 8l4 4-4 4M19 12h-9"/>', lien: '<path d="M7.5 16.5l9-9M9.5 7.5h7v7"/>', plus: '<path d="M12 5v14M5 12h14"/>', croix: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>', coche: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', haut: '<path d="M12 19V5.5M6.5 11 12 5.5 17.5 11"/>', bas: '<path d="M12 5v13.5M6.5 13l5.5 5.5 5.5-5.5"/>', alerte: '<path d="M12 8v5M12 16.5v.1"/><circle cx="12" cy="12" r="8.5"/>', viser: '<path d="M4 9V6.5A2.5 2.5 0 0 1 6.5 4H9M15 4h2.5A2.5 2.5 0 0 1 20 6.5V9M20 15v2.5a2.5 2.5 0 0 1-2.5 2.5H15M9 20H6.5A2.5 2.5 0 0 1 4 17.5V15"/><circle cx="12" cy="12" r="2"/>', corbeille: '<path d="M5 7h14M10 7V5.6A1.6 1.6 0 0 1 11.6 4h.8A1.6 1.6 0 0 1 14 5.6V7M7 7l.7 10.9a2.2 2.2 0 0 0 2.2 2.1h4.200a2.2 2.2 0 0 0 2.2-2.1L17 7"/>', chevron: '<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>', fleche: '<path d="M5 12h13.5M13 6.5 18.5 12 13 17.5"/>', soleil: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1.8M12 19.2V21M3 12h1.8M19.2 12H21M5.6 5.6l1.3 1.3M17.1 17.1l1.3 1.3M5.6 18.4l1.3-1.3M17.1 6.9l1.3-1.3"/>', lune: '<path d="M20 14.3A8.3 8.3 0 0 1 9.7 4a8.3 8.3 0 1 0 10.3 10.3Z"/>', attente: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', tel: '<rect x="7" y="3" width="10" height="18" rx="3"/><path d="M11 18h2"/>', pc: '<rect x="3" y="5" width="18" height="12" rx="2.5"/><path d="M8.5 20.5h7"/>',
  };
  A.ico = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ""}</svg>`;

  /* ---------- Messages ---------- */
  let idM; A.dire = (texte, ton = "") => { const m = $("#message"); m.className = "a-message vu " + ton; m.innerHTML = `${A.ico(ton === "erreur" ? "alerte" : ton === "attente" ? "attente" : "coche")}<span>${F.t(texte)}</span>`; clearTimeout(idM); if (ton !== "attente") idM = setTimeout(() => m.classList.remove("vu"), ton === "erreur" ? 9000 : 4200); };

  /* ---------- Menu ---------- */
  // un troisième élément = une autre page que l'admin du site
  const MENU = [["Vue d'ensemble", [["tableau", "Tableau de bord"], ["visites", "Visites"]]], ["Le site", [["accueil", "Accueil"], ["travail", "Mon travail"], ["tarifs", "Tarifs"], ["moi", "Qui suis-je"], ["contact", "Contact"], ["textes", "Textes légaux"]]], ["Clients et photos", [["galeries", "Galeries clients", "../galerie-admin/"], ["photos", "Photos du site"]]], ["", [["reglages", "Réglages"]]]];
  /** Pose le menu. base : le chemin vers l'admin du site ; actif : la ligne allumée ; sortir : ce que fait « Se déconnecter ». */
  A.poserMenu = ({ base = "", actif = "", sortir }) => {
    F.poserLumiere();   // l'interrupteur du menu prend la bonne position
    $("#menu-liste").innerHTML = `<i class="a-pastille" aria-hidden="true"></i>` + MENU.map(([t, l]) => `${t ? `<p>${F.t(t)}</p>` : "<hr>"}<ul>${l.map(([id, n, u]) => `<li><a href="${id === actif ? "#" : u ? (base ? "../" + u.slice(3) : u) : `${base}#${id}`}" data-id="${id}">${A.ico(id)}<span>${F.t(n)}</span><em hidden></em></a></li>`).join("")}</ul>`).join("");
    $("#qui").innerHTML = `<img src="../images/tailles/nicolas-leveugle-portrait-480.webp" alt=""><span><b>Nicolas</b><small><i></i>Connecté</small></span><button type="button" id="sortir" aria-label="Se déconnecter" title="Se déconnecter">${A.ico("sortir")}</button>`;
    $("#sortir").addEventListener("click", sortir);
    $("#ouvrir-menu").addEventListener("click", () => tiroir(!document.body.classList.contains("menu-ouvert"))); $("#fond").addEventListener("click", () => tiroir(false)); addEventListener("keydown", (e) => e.key === "Escape" && tiroir(false));
    $("#menu-liste").addEventListener("click", (e) => e.target.closest("a") && tiroir(false));
    if (actif) pastille(actif);
    let l0 = innerWidth; addEventListener("resize", () => { if (innerWidth !== l0) { l0 = innerWidth; const p = $(".a-pastille"); p._y = undefined; pastille(A.actif || actif); } });
  };
  const tiroir = (o) => { document.body.classList.toggle("menu-ouvert", o); $("#ouvrir-menu").setAttribute("aria-expanded", String(o)); };
  /** La pastille glisse d'une ligne à l'autre : le bord d'attaque part devant. */
  function pastille(id) {
    A.actif = id;
    const a = $(`#menu-liste a[data-id="${id}"]`), p = $(".a-pastille"); $$("#menu-liste a").forEach((x) => x.toggleAttribute("aria-current", x === a)); if (!a) { p.style.opacity = 0; return; }
    const y = a.offsetTop, avant = p._y; p.classList.toggle("descend", y > (avant ?? y)); p.style.opacity = 1; if (avant === undefined) p.style.transition = "none"; p.style.top = y + "px"; p.style.bottom = p.parentElement.scrollHeight - y - a.offsetHeight + "px"; if (avant === undefined) { p.offsetWidth; p.style.transition = ""; } p._y = y;
    p.style.left = a.offsetLeft + "px"; p.style.right = p.parentElement.clientWidth - a.offsetLeft - a.offsetWidth + "px";   // deux colonnes sur téléphone
  }
  A.pastille = pastille;
  A.badge = (id, t) => { const e = $(`#menu-liste a[data-id="${id}"] em`); if (e) { e.hidden = !t; e.textContent = t || ""; } };

  /** Le fond suit la lumière d'Ath : bleu la nuit, doré au lever et au coucher, clair en journée. */
  const ciel = () => { const d = S.hauteur(Date.now()); document.documentElement.dataset.ciel = d > 6 ? "jour" : d > -0.833 ? "dore" : d > -6 ? "bleu" : "nuit"; }; ciel(); setInterval(ciel, 60000);
})();
