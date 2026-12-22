/* ============================================================
   ADMIN — le tableau de bord et les visites. Que des vraies données :
   visites (Cloudflare), galeries (serveur des galeries), publications (GitHub), soleil d'Ath.
   ============================================================ */
(function () {
  "use strict";
  const A = window.A, F = window.F, { $, $$ } = F, G = A.graphe, S = window.Lumiere, C = A.carte;
  const PERIODES = [{ v: "7", t: "7 jours" }, { v: "30", t: "30 jours" }, { v: "90", t: "90 jours" }], memo = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }, garder = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  let jours = +memo("admin-periode", 30);
  const periode = (changer) => { const o = document.createElement("div"); requestAnimationFrame(() => { F.onglets(o, PERIODES, String(jours), (v) => { jours = +v; garder("admin-periode", v); changer(); }); o.setAttribute("aria-label", "Période"); }); return o; };
  const voirSite = () => { const a = document.createElement("a"); a.className = "a-bouton plein"; a.href = "../"; a.target = "_blank"; a.rel = "noopener"; a.innerHTML = `<span>Voir le site</span>${A.ico("lien")}`; return a; };

  /* ---------- Un chiffre clé ---------- */
  const cle = (id, icone, titre, serie) => C(3, `<div class="k-tete"><i style="--s:var(--s${serie})">${A.ico(icone)}</i><span>${F.t(titre)}</span><em class="k-ecart" hidden></em></div><p class="k-valeur">–</p><div class="k-bas"><small></small><div class="k-trait"></div></div>`, { classe: "k", id, lt: 3 });
  function remplir(id, { v, avant, sous, trait, serie = 1, dire }) {
    const c = $("#" + id), e = $(".k-ecart", c); $("small", c).textContent = F.fr(sous || ""); e.hidden = true;
    if (avant > 0 && v !== avant) { const p = Math.round(((v - avant) / avant) * 100); if (p) { e.hidden = false; e.className = "k-ecart " + (p > 0 ? "plus" : "moins"); e.textContent = `${p > 0 ? "▲" : "▼"} ${A.nb(Math.abs(p))} %`; e.title = `${A.nb(avant)} sur la période d'avant`; } }
    const dessine = trait ? G.etincelle($(".k-trait", c), trait, serie) : () => {}; if (!trait) $(".k-trait", c).innerHTML = ""; return () => { A.compter($(".k-valeur", c), v, dire); dessine(); };
  }
  const pasRelie = (m) => C(12, `<form class="a-relier"><i>${A.ico("galeries")}</i><div><h2>Relie tes galeries</h2><p class="a-doux">${F.t(m || "Pour voir tes visites et tes galeries ici, entre une fois le mot de passe de l'admin des galeries. Cet appareil s'en souviendra.")}</p></div><input type="password" autocomplete="current-password" aria-label="Mot de passe des galeries" placeholder="Mot de passe des galeries" required><button class="a-bouton plein" type="submit"><span>Relier</span></button><p class="erreur" role="alert"></p></form>`, { lt: 6 });
  const brancherRelier = (z) => $(".a-relier", z)?.addEventListener("submit", async (e) => { e.preventDefault(); const f = e.target, b = $("button", f); b.disabled = true; try { await A.galeries.connecter($("input", f).value); A.recharger(); } catch (x) { $(".erreur", f).textContent = F.fr(x.message); b.disabled = false; } });
  const petit = (t) => String(t).replace(/^./, (x) => x.toUpperCase());

  /* ---------- Ce qui demande un coup d'œil ---------- */
  // Rappels laissés par Claude : on les coche une fois faits.
  const RAPPELS = [{ id: "accord-galeries-dec-2026", icone: "alerte", t: "Accord à vérifier", d: "4 photos du nouveau site viennent de galeries clients (saut, feuille d'automne, casques). Vérifie que les personnes et l'entreprise sont d'accord.", u: "#photos" }, { id: "relire-textes-dec-2026", icone: "travail", t: "Textes à relire", d: "Les textes de « Mon travail » sont nouveaux : relis-les et change ce qui ne te ressemble pas.", u: "#travail" }];
  const faits = () => { try { return JSON.parse(memo("admin-rappels", "[]")); } catch (e) { return []; } };
  function aVoir(galeries) {
    const l = [], vus = (() => { try { return JSON.parse(memo("admin-coeurs", "{}")); } catch (e) { return {}; } })();
    (galeries || []).forEach((g) => {
      const nom = g.name || g.title; if (!g.photoCount) l.push({ icone: "photos", t: `« ${nom} » est vide`, d: "La galerie est créée, mais les photos ne sont pas encore envoyées.", u: "../galerie-admin/#" + encodeURIComponent(g.id) });
      if (g.favoriteCount && g.favoriteCount !== vus[g.id]) l.push({ icone: "galeries", t: `${nom} : ${g.favoriteCount} coup${g.favoriteCount > 1 ? "s" : ""} de cœur`, d: vus[g.id] ? `${g.favoriteCount > vus[g.id] ? "+" : "−"}${Math.abs(g.favoriteCount - vus[g.id])} depuis ta dernière visite.` : "Le client a commencé sa sélection.", u: "../galerie-admin/#" + encodeURIComponent(g.id), coeur: [g.id, g.favoriteCount] });
    });
    const f = faits(); RAPPELS.filter((r) => !f.includes(r.id)).forEach((r) => l.push(r)); return l;
  }
  const ligneAVoir = (x, i) => `<li><i>${A.ico(x.icone)}</i><a href="${F.h(x.u)}"><b>${F.t(x.t)}</b><small>${F.t(x.d)}</small></a><button type="button" data-n="${i}" aria-label="C'est fait" title="C'est fait">${A.ico("coche")}</button></li>`;

  /* ---------- Publications ---------- */
  const ilYA = (iso) => { const m = Math.round((Date.now() - new Date(iso)) / 6e4); return m < 2 ? "à l'instant" : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : m < 2880 ? "hier" : m < 43200 ? `il y a ${Math.round(m / 1440)} jours` : new Date(iso).toLocaleDateString("fr-BE", { day: "numeric", month: "short" }); };
  A.ilYA = ilYA;
  const publications = (l) => { const u = l.filter((c) => !/github-actions|\[bot\]/i.test(c.commit.author.name + (c.author?.login || "")) && !/^(Maquette|Merge)/i.test(c.commit.message)).slice(0, 5); return u.length ? `<ul class="a-fil">${u.map((c) => `<li><i class="${/claude/i.test(c.commit.message) ? "c" : ""}"></i><a href="${F.h(c.html_url)}" target="_blank" rel="noopener">${F.t(c.commit.message.split("\n")[0].replace(/ \(admin\)$/, ""))}</a><small>${F.t(ilYA(c.commit.author.date))}</small></li>`).join("")}</ul>` : `<p class="a-vide">Rien de récent.</p>`; };

  /* ============================================================ TABLEAU DE BORD */
  A.vues.tableau = async (z, ctx) => {
    const p = S.parties(Date.now()), salut = p.h < 5 ? "Bonne nuit" : p.h < 12 ? "Bonjour" : p.h < 18 ? "Bon après-midi" : "Bonsoir", nuit = S.hauteur(Date.now()) < -0.833, jour = petit(new Date().toLocaleDateString("fr-BE", { weekday: "long", day: "numeric", month: "long" }));
    ctx.titre(`${salut} Nicolas`, jour, nuit ? "lune" : "soleil"); const relie = A.galeries.relie(); ctx.outils(...(relie ? [periode(() => visites(true))] : []), voirSite());
    // la feuille reste entière le temps d'aller chercher les données (deux secondes au plus)
    let galeries = null, stats = null, refus = null; const attente = relie ? [A.galeries.visites(jours).then((d) => (stats = d)).catch((e) => (refus = e)), A.galeries.liste().then((l) => (galeries = l)).catch((e) => (refus ||= e))] : [], histoire = A.depot.historique(25).catch(() => null);
    await Promise.race([Promise.all(attente), A.attendre(2200)]); if (!ctx.encore()) return; const coupe = !relie || refus?.connexion;

    z.innerHTML = (coupe ? pasRelie() : cle("k-visites", "visites", "Visites", 1) + cle("k-vues", "vues", "Pages vues", 3) + cle("k-galeries", "photos", "Galeries clients", 2) + cle("k-coeurs", "galeries", "Coups de cœur", 5)
      + C(8, `<div class="legende"><span class="s1">Cette période</span><span class="s0">Juste avant</span></div><div id="courbe"></div>`, { titre: "Visites", sous: "Par jour", outil: `<div id="mesure"></div>`, classe: "haute" }))
      + C(coupe ? 6 : 4, `<div class="auj">${coupe ? "" : `<p class="k-valeur" id="auj-v">–</p><p class="a-doux" id="auj-t"></p>`}</div><div id="soleil"></div>`, { titre: "Aujourd'hui", sous: jour, classe: "haute" })
      + (coupe ? "" : C(5, `<div id="g-liste"></div>`, { titre: "Galeries récentes", outil: `<a class="a-lien" href="../galerie-admin/">Tout voir</a>` }))
      + C(coupe ? 6 : 4, `<div id="avoir"></div>`, { titre: "À voir", lt: coupe ? 6 : 3, id: "carte-avoir" }) + (coupe ? "" : C(3, `<div id="appareils"></div>`, { titre: "Appareils", lt: 3 }) + C(4, `<div id="pages"></div>`, { titre: "Pages les plus vues", lt: 3 }) + C(4, `<div id="sources"></div>`, { titre: "D'où viennent-ils ?", lt: 3 }))
      + C(coupe ? 12 : 4, `<div id="fil"><p class="a-vide">…</p></div>`, { titre: "Dernières publications", lt: 6 });
    brancherRelier(z); ctx.animer.push(G.soleil($("#soleil")));

    let mesure = "visites"; if (!coupe) F.onglets($("#mesure"), [{ v: "visites", t: "Visites" }, { v: "vues", t: "Pages" }], mesure, (v) => { mesure = v; if (stats) courbe()(); });
    const courbe = () => G.courbe($("#courbe"), { serie: stats.actuel, avant: stats.avant, cle: mesure, mots: mesure === "visites" ? ["visite", "visites"] : ["page vue", "pages vues"] });
    function chiffres() {
      const d = stats, a = d.actuel, auj = a[a.length - 1], hier = a[a.length - 2], sp = `sur ${d.jours} jours`; $(".legende .s0", z).hidden = !d.avant;
      $("#auj-t").textContent = F.fr(`visite${auj.visites > 1 ? "s" : ""} aujourd'hui, ${A.nb(hier?.visites || 0)} hier`);
      return [remplir("k-visites", { v: d.visites, avant: d.visitesAvant, sous: sp, trait: a.map((x) => x.visites) }), remplir("k-vues", { v: d.vues, avant: d.vuesAvant, sous: `${(d.visites ? d.vues / d.visites : 0).toLocaleString("fr-BE", { maximumFractionDigits: 1 })} par visite`, trait: a.map((x) => x.vues), serie: 3 }), courbe(), () => A.compter($("#auj-v"), auj.visites),
        G.barres($("#pages"), A.galeries.regrouper(d.pages, A.galeries.nomPage, "vues").filter((l) => l.nom !== "Maquettes").slice(0, 6)), G.anneau($("#appareils"), A.galeries.regrouper(d.appareils, A.galeries.nomAppareil, "visites"), (n) => n.toLowerCase()), G.barres($("#sources"), A.galeries.regrouper(d.sources, A.galeries.nomSource, "visites").slice(0, 6), { serie: 3 })];
    }
    async function visites(change) {
      if (change) { $$(".k, .haute, .a-carte:has(#pages), .a-carte:has(#sources), .a-carte:has(#appareils)", z).forEach((c) => c.classList.add("relit")); try { stats = await A.galeries.visites(jours); } catch (e) { A.dire("Statistiques indisponibles : " + e.message, "erreur"); } if (!ctx.encore()) return; $$(".relit", z).forEach((c) => c.classList.remove("relit")); chiffres().forEach((f, i) => setTimeout(f, i * 40)); }
    }
    function clients() {
      const l = galeries, n = l.reduce((t, g) => t + (g.photoCount || 0), 0), c = l.reduce((t, g) => t + (g.favoriteCount || 0), 0), avec = l.filter((g) => g.favoriteCount).length; A.badge("galeries", l.length ? String(l.length) : "");
      $("#g-liste").innerHTML = l.length ? `<ul class="a-galeries">${l.slice(0, 5).map((g) => `<li><a href="../galerie-admin/#${encodeURIComponent(g.id)}"><i data-g="${F.h(g.id)}">${A.ico("photos")}</i><span><b>${F.t(g.name || "Sans nom")}</b><small>${F.t(g.title || ilYA(g.createdAt))}</small></span><span class="n">${A.nb(g.photoCount || 0)}<small>photo${g.photoCount > 1 ? "s" : ""}</small></span>${g.favoriteCount ? `<em class="coeur">♥ ${A.nb(g.favoriteCount)}</em>` : `<em class="${g.photoCount ? "ok" : "vide"}">${g.photoCount ? "En ligne" : "Vide"}</em>`}</a></li>`).join("")}</ul>` : `<p class="a-vide">Aucune galerie pour l'instant.</p>`;
      // une vraie photo de la galerie, la première
      l.slice(0, 5).filter((g) => g.photoCount).forEach((g) => A.galeries.detail(g.id).then((d) => { const p = d.photos?.[0], i = p && $(`#g-liste [data-g="${CSS.escape(g.id)}"]`); if (i) { const m = new Image(); m.alt = ""; m.onload = () => i.replaceChildren(m); m.src = A.galeries.photo(g, p.filename); } }).catch(() => {}));
      return [remplir("k-galeries", { v: l.length, sous: `${A.nb(n)} photo${n > 1 ? "s" : ""} livrée${n > 1 ? "s" : ""}` }), remplir("k-coeurs", { v: c, sous: avec ? `chez ${avec} client${avec > 1 ? "s" : ""}` : "pas encore de sélection" })];
    }
    function voir() {
      const l = aVoir(galeries); $("#avoir").innerHTML = l.length ? `<ul class="a-voir">${l.map(ligneAVoir).join("")}</ul>` : `<p class="a-vide">Tout est en ordre. Bonne lumière !</p>`; ctx.titre(`${salut} Nicolas`, jour, nuit ? "lune" : "soleil");
      if (l.length) { const b = document.createElement("button"); b.type = "button"; b.className = "a-lien"; b.textContent = F.fr(`${l.length} chose${l.length > 1 ? "s" : ""} à voir`); b.addEventListener("click", () => $("#carte-avoir").scrollIntoView({ block: "center", behavior: F.calme ? "auto" : "smooth" })); $("#sous").append(" · ", b); }
      $$("#avoir button").forEach((b) => b.addEventListener("click", () => { const x = l[+b.dataset.n]; if (x.id) garder("admin-rappels", JSON.stringify([...faits(), x.id])); if (x.coeur) { const v = JSON.parse(memo("admin-coeurs", "{}")); v[x.coeur[0]] = x.coeur[1]; garder("admin-coeurs", JSON.stringify(v)); } const li = b.closest("li"); li.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(26px)" }], { duration: F.calme ? 0 : 240, easing: "ease-in" }).finished.then(voir); }));
    }
    voir(); if (galeries) ctx.animer.push(...clients()); if (stats) ctx.animer.push(...chiffres());
    histoire.then((l) => ctx.encore() && ($("#fil").innerHTML = l ? publications(l) : `<p class="a-vide">GitHub ne répond pas.</p>`));
    // ce qui arrive en retard se pose quand c'est prêt
    if (!coupe && attente.length) Promise.all(attente).then(() => { if (!ctx.encore()) return; if (refus) { A.dire(refus.connexion ? "La connexion aux galeries a expiré." : "Statistiques indisponibles : " + refus.message, "erreur"); if (refus.connexion) A.recharger(); } if (stats && !$("#courbe svg")) chiffres().forEach((f) => f()); if (galeries && !$("#g-liste").childElementCount) { clients().forEach((f) => f()); voir(); } });
  };

  /* ============================================================ VISITES */
  A.vues.visites = async (z, ctx) => {
    const relire = async () => { $$(".a-carte", z).forEach((c) => c.classList.add("relit")); try { await dessiner(await A.galeries.visites(jours)); } catch (e) { A.dire(e.message, "erreur"); } $$(".relit", z).forEach((c) => c.classList.remove("relit")); };
    ctx.titre("Visites", "Qui regarde ton site, et d'où"); if (!A.galeries.relie()) { z.innerHTML = pasRelie(); brancherRelier(z); return; } ctx.outils(periode(relire), voirSite());
    let d; try { d = await A.galeries.visites(jours); } catch (e) { z.innerHTML = e.connexion ? pasRelie() : C(12, `<p class="a-vide">${F.t(e.message)}</p>`); brancherRelier(z); return; } if (!ctx.encore()) return;
    z.innerHTML = cle("k-visites", "visites", "Visites", 1) + cle("k-vues", "vues", "Pages vues", 3) + cle("k-par", "travail", "Pages par visite", 2) + cle("k-contact", "contact", "Vues de Contact", 5) + C(12, `<div class="legende"><span class="s1">Cette période</span><span class="s0">Juste avant</span></div><div id="courbe"></div>`, { titre: "Visites", sous: "Par jour. Glisse la souris ou le doigt pour lire un jour.", outil: `<div id="mesure"></div>`, classe: "haute" })
      + C(4, `<div id="pages"></div>`, { titre: "Pages les plus vues" }) + C(4, `<div id="sources"></div>`, { titre: "D'où viennent-ils ?", lt: 3 }) + C(4, `<div id="pays"></div>`, { titre: "Pays", lt: 3 }) + C(4, `<div id="appareils"></div>`, { titre: "Appareils" }) + C(8, `<div class="a-table" tabindex="0" role="region" aria-label="Jour par jour"><table><thead><tr><th>Jour</th><th>Visites</th><th>Pages vues</th></tr></thead><tbody></tbody></table></div>`, { titre: "Jour par jour" });
    let mesure = "visites"; F.onglets($("#mesure"), [{ v: "visites", t: "Visites" }, { v: "vues", t: "Pages" }], mesure, (v) => { mesure = v; courbe(d)(); });
    const courbe = (x) => G.courbe($("#courbe"), { serie: x.actuel, avant: x.avant, cle: mesure, mots: mesure === "visites" ? ["visite", "visites"] : ["page vue", "pages vues"] });
    const dessiner = async (x, direct = true) => {
      d = x; const a = x.actuel, R = A.galeries, contact = R.regrouper(x.pages, R.nomPage, "vues").find((l) => l.nom === "Contact")?.v || 0, un = (v) => v.toLocaleString("fr-BE", { maximumFractionDigits: 1, minimumFractionDigits: 1 }); $(".legende .s0", z).hidden = !x.avant;
      const l = [remplir("k-visites", { v: x.visites, avant: x.visitesAvant, sous: `sur ${x.jours} jours`, trait: a.map((q) => q.visites) }), remplir("k-vues", { v: x.vues, avant: x.vuesAvant, sous: `sur ${x.jours} jours`, trait: a.map((q) => q.vues), serie: 3 }), remplir("k-par", { v: x.visites ? x.vues / x.visites : 0, sous: "en moyenne", dire: un }), remplir("k-contact", { v: contact, sous: "des clients possibles" }), courbe(x),
        G.barres($("#pages"), R.regrouper(x.pages, R.nomPage, "vues").filter((q) => q.nom !== "Maquettes").slice(0, 8)), G.barres($("#sources"), R.regrouper(x.sources, R.nomSource, "visites").slice(0, 8), { serie: 3 }), G.barres($("#pays"), R.regrouper(x.pays, R.nomPays, "visites").slice(0, 8)), G.anneau($("#appareils"), R.regrouper(x.appareils, R.nomAppareil, "visites"), (n) => n.toLowerCase())];
      $("tbody", z).innerHTML = a.slice().reverse().map((q) => `<tr><td>${F.t(petit(new Date(q.jour + "T12:00:00").toLocaleDateString("fr-BE", { weekday: "short", day: "numeric", month: "long" })))}</td><td>${A.nb(q.visites)}</td><td>${A.nb(q.vues)}</td></tr>`).join("");
      if (direct) l.forEach((f, i) => setTimeout(f, i * 40)); else ctx.animer.push(...l);
    };
    await dessiner(d, false);
  };
})();
