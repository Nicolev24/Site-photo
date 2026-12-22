/* ============================================================
   ADMIN — modifier une page : les champs à gauche, le vrai site à droite, en direct.
   L'aperçu est la vraie page, dans un cadre : elle lit les brouillons posés dans window.__brouillons
   (voir F.lire et F.rafraichir dans js/site/commun.js). Rien ne change en ligne avant « Publier ».
   Dans un chemin, « $u » = particuliers ou commerces, selon la pastille au-dessus de l'aperçu.
   ============================================================ */
(function () {
  "use strict";
  const A = window.A, F = window.F, { $, $$ } = F, C = A.champs, D = A.depot;
  const T = (c, n, o) => ({ t: "texte", c, n, ...o }), L = (c, n, o) => ({ t: "long", c, n, ...o }), P = (c, n, o) => ({ t: "photo", c, n, ...o }), LI = (c, n, o) => ({ t: "liste", c, n, ...o }), M = (n) => ({ t: "mot", n });
  const PROJETS = [["", "Aucun lien"], ["mariage", "Mariage"], ["seance", "Séance photo"], ["evenement", "Événement"], ["photos-commerce", "Photos de commerce"], ["site", "Site web"]];
  const TITRE_TEXTE = [T("titre", "Titre"), L("texte", "Texte")], fiches = (c, n, o = {}) => LI(c, n, { champs: TITRE_TEXTE, resume: (x) => x.titre, neuf: { titre: "", texte: "" }, ...o });

  /* ---------- Les pages. Une carte = [titre, sous-titre, champs, fichier (sinon celui de la page)] ---------- */
  const PAGES = {
    accueil: { nom: "Accueil", sous: "Donner envie, puis orienter", page: "index", fichier: "accueil.json", univers: true, cartes: [
      ["Ouverture", "Ce qu'on voit en premier", [T("ouverture.titre", "Grande phrase"), T("ouverture.sur", "Petit texte au-dessus"), L("ouverture.$u", "Phrase d'accroche"), M("La photo d'ouverture et celle du déclic sont préparées en 3D : demande à Claude pour les changer.")]],
      ["Mon travail", "Trois photos", [T("travail.titre", "Titre"), T("travail.lien", "Lien"), LI("travail.$u", "", { photos: true, fixe: true, noms: ["À gauche", "Au milieu, devant", "À droite"] })]],
      ["Le déclic", "Quatre phrases pendant que la photo se fait", [T("declic.titre", "Titre"), T("declic.$u.0", "1. La lumière"), T("declic.$u.1", "2. Le détail"), T("declic.$u.2", "3. L'instant"), T("declic.$u.3", "4. Les couleurs")]],
      ["La phrase", "On touche ce qu'on prépare", [T("choix.$u.debut", "Début de la phrase"), LI("choix.$u.mots", "", { fixe: true, champs: [T("mot", "Mot"), P("_", "Petite photo", { alt: false })], resume: (x) => x.mot }), T("choix.$u.autre", "Pour changer de public")]],
      ["Fin de page", "L'invitation", [T("fin.titre", "Titre"), T("fin.bouton", "Bouton"), T("fin.note", "Petite ligne")]] ] },
    travail: { nom: "Mon travail", sous: "Une présentation, pas une galerie", page: "travail", fichier: "pages/travail.json", univers: true, cartes: [
      ["Présentation", "Le haut de la page", [L("$u.titre", "Titre"), L("$u.texte", "Texte")]],
      ["Chapitres", "Deux photos et un texte chacun", [LI("$u.chapitres", "", { max: 6, min: 1, ajouter: "Ajouter un chapitre", neuf: { sujet: "", titre: "", texte: "", grande: { image: "", alt: "", position: "50% 50%" }, petite: { image: "", alt: "", position: "50% 50%" }, projet: "", lien: "" }, resume: (x) => x.sujet, champs: [T("sujet", "Sujet"), T("titre", "Titre"), L("texte", "Texte"), P("grande", "Grande photo"), P("petite", "Petite photo"), { t: "choix", c: "projet", n: "Lien vers une page de tarifs", options: () => PROJETS }, T("lien", "Texte du lien", { aide: "Exemple : Les formules mariage" })] })]],
      ["Fin de page", "", [T("fin.titre", "Titre"), T("fin.bouton", "Bouton"), T("fin.instagram", "Lien vers Instagram")]] ] },
    tarifs: { nom: "Tarifs", sous: "Choisir son projet, puis les questions", page: "services", fichier: "tarifs.json", univers: true, avant: () => tuiles(), cartes: [
      ["Toujours compris", "Sous la liste des projets", [LI("inclus", "Compris dans toutes les formules", { simple: true, ajouter: "Ajouter une ligne" }), T("deplacement.prix", "Déplacement"), T("deplacement.detail", "Et ensuite")]],
      ["Vos questions", "Selon le public choisi", [LI("faq.$u", "", { champs: [L("question", "Question"), L("answer", "Réponse")], resume: (x) => x.question, neuf: { question: "", answer: "" }, ajouter: "Ajouter une question" })]],
      ["Avant et après la séance", "Textes communs à toutes les pages de projet", [T("recit.$u.avant_titre", "Avant : titre"), L("recit.$u.avant", "Avant : texte"), T("recit.$u.apres_titre", "Après : titre"), L("recit.$u.apres", "Après : texte")]],
      ["Mention légale", "En bas de page", [L("mention_tva", "TVA")]] ] },
    moi: { nom: "Qui suis-je", sous: "Toi, et ta façon de travailler", page: "moi", fichier: "pages/moi.json", univers: true, cartes: [
      ["Présentation", "Le haut de la page", [T("$u.titre", "Titre"), L("$u.texte", "Texte principal"), L("$u.suite", "Suite"), P("$u.photo", "Ta photo")]],
      ["Ta façon de travailler", "Deux photos et un texte", [T("$u.facon.titre", "Titre"), L("$u.facon.texte", "Texte"), L("$u.facon.suite", "Suite"), T("$u.facon.lien", "Lien vers Mon travail"), P("$u.facon.grande", "Grande photo"), P("$u.facon.petite", "Petite photo")]],
      ["Fin de page", "", [T("fin.titre", "Titre"), T("fin.bouton", "Bouton")]] ] },
    contact: { nom: "Contact", sous: "Où tes clients t'écrivent", page: "contact", fichier: "pages/contact.json", cartes: [
      ["La page", "", [T("titre", "Titre"), L("merci", "Après l'envoi", { aide: "Affiché après « Merci » et le prénom." })]],
      ["Tes coordonnées", "Utilisées partout sur le site et dans les galeries", [T("email", "E-mail", { genre: "email", aide: "Les messages du formulaire arrivent ici. Si tu la changes, FormSubmit t'enverra un e-mail à confirmer une fois." }), T("whatsapp_url", "Lien WhatsApp"), T("instagram_handle", "Nom Instagram"), T("instagram_url", "Lien Instagram"), T("zone", "Zone"), T("response_delay", "Délai de réponse"), T("avis_google_url", "Lien pour laisser un avis Google")], "contact.json"] ] },
  };
  const texteLegal = (page, nom) => ({ nom, sous: "Texte légal", page, fichier: `pages/${page}.json`, cartes: [["En-tête", "", [T("titre", "Titre"), L("texte", "Introduction")]], ["Le texte", "Titres, paragraphes et listes", [LI("blocs", "", { ajouter: "Ajouter un morceau", neuf: { type: "texte", texte: "" }, resume: (x) => (x.type === "liste" ? "• " + (x.lignes || []).join(", ") : x.texte), champs: [{ t: "choix", c: "type", n: "Sorte", options: () => [["titre", "Titre"], ["texte", "Paragraphe"], ["liste", "Liste"]] }, L("texte", "Texte", { si: (o) => o.type !== "liste" }), LI("lignes", "Lignes", { simple: true, si: (o) => o.type === "liste" })] })]]] });
  const projet = (p) => ({ nom: p.nom, sous: "Le prix, puis avant, pendant, après", page: p.page, fichier: "tarifs.json", racine: () => `projets.${brouillons["tarifs.json"].donnees.projets.findIndex((x) => x.id === p.id)}`, fixe: p.univers, retour: true, cartes: [
    ["En-tête", "La grande photo du haut", [T("titre", "Titre"), L("promesse", "Phrase"), P("photo", "Photo"), P("photo_liste", "Photo sur la page Tarifs", { alt: false }), T("pourqui", "Sous le nom, sur la page Tarifs"), T("nom", "Nom dans le formulaire de contact")]],
    ["Formules", p.devis_seulement ? "Sur devis" : "Durées et prix", p.devis_seulement ? [LI("facteurs", "Ce qui fait varier le prix", { simple: true })] : [LI("formules", "", { min: 1, max: 4, ajouter: "Ajouter une formule", neuf: { nom: "", duree: "Environ 1 h", ensemble: "", prix: "100 €", phare: false, inclus: [""] }, resume: (x) => `${x.nom} · ${x.prix}`, champs: [T("nom", "Nom"), T("duree", "Durée", { aide: "Écris les heures ainsi : 2 h ou 2 h 30. La barre s'étire toute seule." }), L("ensemble", "Ce qu'on fait ensemble", { aide: "La phrase mise en avant sur ordinateur." }), T("prix", "Prix", { place: "200 €" }), LI("inclus", "Ce qui est compris", { simple: true, ajouter: "Ajouter une ligne" }),
      ...(p.moments ? [{ t: "choix", c: "couvre.0", n: "Commence à", nombre: true, options: () => p.moments.map((m, i) => [i, m]) }, { t: "choix", c: "couvre.1", n: "Finit après", nombre: true, options: () => p.moments.map((m, i) => [i, m]) }] : []), { t: "bascule", c: "phare", n: "Proposée en premier", apres: (o, oui) => oui && C.lire(brouillons["tarifs.json"].donnees, PAGE.racine()).formules.forEach((f) => (f.phare = f === o)) }, { t: "bascule", c: "devis", n: "Sur devis, sans prix fixe", vide: "retirer" }] })]],
    ...(p.fil ? [["Avant et après, en bref", "De chaque côté de « Ensemble », sur ordinateur", [L("fil.avant", "Avant"), L("fil.apres", "Après")]]] : []),
    ...(p.pendant ? [["Avant", p.lumiere ? "La lumière de sa date" : "La liste des photos", p.lumiere ? [T("lumiere", "Fin de la phrase", { aide: "Après « lumière dorée de 21 h à 22 h »." }), M("Le titre et le texte sont communs : page Tarifs, « Avant et après la séance ».")] : [LI("liste", "Ce que le client peut cocher", { champs: [T("nom", "Nom"), T("texte", "Détail")], resume: (x) => x.nom, neuf: { nom: "", texte: "" } })]], ["Pendant", "Quelques photos en bande", [T("pendant.titre", "Titre"), L("pendant.texte", "Texte"), LI("pendant.photos", "Photos", { photos: true, point: false, max: 8, min: 2, ajouter: "Ajouter des photos" })]], ["Après", p.galerie ? "La galerie à essayer : quatre photos" : "Une photo, quatre formats", [p.galerie ? LI("galerie", "", { photos: true, chemins: true, max: 4, min: 4 }) : P("formats", "La photo recadrée", { point: false })]]] : []),
    ["Ce qu'on reçoit", "", [fiches("recevez", "", { max: 6, min: 1 })]], ...(p.exemples ? [["Exemples", "", [fiches("exemples", "", { max: 6 })]], ["Étapes", "Du premier message au site", [fiches("etapes", "", { max: 6 })]]] : []),
    ["Options et note", "La petite ligne en bas", [LI("options", "Options", { champs: [T("nom", "Nom"), T("prix", "Prix"), T("detail", "Détail")], resume: (x) => `${x.nom} · ${x.prix}`, neuf: { nom: "", prix: "", detail: "" } }), L("note", "Note")]] ] });

  /* ---------- Brouillons ---------- */
  const brouillons = {}, vus = (window.__brouillons = {}); let PAGE = null;
  async function charger(f) { if (brouillons[f]) return brouillons[f]; const x = await D.lireJson("content/" + f), b = (brouillons[f] = { sha: x.sha, origine: JSON.stringify(x.donnees), donnees: x.donnees }); vus[f] = b.donnees; return b; }
  // la petite photo de la phrase est rangée dans la ligne elle-même : le champ « _ » la présente comme une photo
  const relier = (d) => Object.values(d.choix || {}).forEach((u) => u.mots?.forEach((m) => Object.defineProperty(m, "_", { configurable: true, enumerable: false, get: () => new Proxy(m, {}), set: (v) => { m.image = v.image; m.position = v.position; } })));
  const change = (f) => { const b = brouillons[f]; return !!b && JSON.stringify(b.donnees) !== b.origine; }, modifies = () => Object.keys(brouillons).filter(change); A.modifie = () => modifies().length > 0;
  const fichiersDe = (p) => [...new Set([p.fichier, ...p.cartes.map((c) => c[3]).filter(Boolean), `pages/${p.page}.json`])];
  const pastilles = () => { const m = modifies(), a = { accueil: ["accueil.json", "pages/index.json"], travail: ["pages/travail.json"], tarifs: ["tarifs.json", "pages/services.json", ...Object.values(vus["tarifs.json"]?.projets || []).map((p) => `pages/${p.page}.json`)], moi: ["pages/moi.json"], contact: ["pages/contact.json", "contact.json"], textes: ["pages/mentions-legales.json", "pages/confidentialite.json"] }; Object.entries(a).forEach(([id, l]) => { const e = $(`#menu-liste a[data-id="${id}"] em`), n = l.some((f) => m.includes(f)); e.hidden = !n; e.className = n ? "neuf" : ""; e.title = n ? "Changements pas encore publiés" : ""; }); };

  /* ---------- Les projets, en tuiles ---------- */
  function tuiles() { const l = vus["tarifs.json"].projets; return A.carte(12, `<div class="a-tuiles">${l.map((p) => { const f = p.formules.find((x) => !x.devis); return `<a href="#tarifs/${p.id}"><img src="${F.h(A.photos.vignette(p.photo.image))}" alt="" style="object-position:${F.h(p.photo.position)}"><span><b>${F.t(p.titre)}</b><small>${F.t(f ? `dès ${f.prix}` : "sur devis")}</small></span></a>`; }).join("")}</div>`, { titre: "Tes projets", sous: "Touche un projet pour changer ses prix, ses textes et ses photos" }); }

  /* ============================================================ L'ÉDITEUR */
  async function editer(z, ctx, page) {
    PAGE = page; ctx.titre(page.nom, page.sous, page.retour ? "" : ""); const fichiers = fichiersDe(page); await Promise.all(fichiers.map(charger)); if (brouillons["accueil.json"]) relier(brouillons["accueil.json"].donnees); if (!ctx.encore()) return;
    let u = page.fixe || F.univers(); const chemin = (c) => (page.racine ? page.racine() + "." : "") + c.replace("$u", u);
    if (page.retour) { const r = document.createElement("a"); r.href = "#tarifs"; r.className = "a-lien"; r.textContent = "← Tous les tarifs"; $("#sous").replaceChildren(r); }

    /* publier, annuler */
    const barre = document.createElement("div"); barre.className = "e-etat"; barre.innerHTML = `<p role="status"></p><button class="a-bouton" type="button" data-annuler><span>Annuler</span></button><button class="a-bouton plein e-publier" type="button"><i></i><span>Publier</span></button>`; ctx.outils(barre); const pub = $(".e-publier", barre), ann = $("[data-annuler]", barre), mot = $("p", barre);
    const siens = () => fichiers.filter(change), etat = () => { const n = siens().length; barre.classList.toggle("modifie", !!n); mot.textContent = n ? "Pas encore publié" : ""; pub.disabled = ann.disabled = !n; pastilles(); };
    ann.addEventListener("click", () => { if (!confirm("Oublier les changements de cette page ?")) return; siens().forEach((f) => { const b = brouillons[f], neuf = JSON.parse(b.origine); Object.keys(b.donnees).forEach((k) => delete b.donnees[k]); Object.assign(b.donnees, neuf); if (f === "accueil.json") relier(b.donnees); }); formulaire(); rafraichir(0); etat(); });
    pub.addEventListener("click", () => publier(siens()).then((ok) => { etat(); if (ok) formulaire(); }));

    /* la page */
    const universes = page.univers && !page.fixe;
    z.classList.add("edition"); z.innerHTML = `${page.avant ? page.avant() : ""}<div class="e-colonne" id="cartes"></div><section class="a-carte e-apercu"><header><div class="e-choix">${universes ? `<div id="e-univers"></div>` : `<h2>Aperçu</h2>`}</div><div class="e-choix"><div class="e-ecrans" role="group" aria-label="Taille de l'écran"><button type="button" data-e="tel" aria-label="Téléphone">${A.ico("tel")}</button><button type="button" data-e="pc" aria-label="Ordinateur">${A.ico("pc")}</button></div><a class="a-rond" href="../${page.page === "index" ? "" : page.page + ".html"}" target="_blank" rel="noopener" aria-label="Ouvrir la page en ligne" title="Ouvrir la page en ligne">${A.ico("lien")}</a></div></header><div class="e-fenetre"><iframe title="Aperçu de la page ${F.h(page.nom)}" src="../${page.page}.html?pour=${u}"></iframe></div><p class="a-doux e-aide">Touche un texte ou une photo de l'aperçu : son champ s'ouvre.</p></section><div class="e-bascule"><button class="a-bouton plein" type="button"><span>Voir l'aperçu</span></button></div>`;
    const cadre = $("iframe", z), fen = $(".e-fenetre", z);
    if (universes) { const o = F.ongletsUnivers($("#e-univers", z)); void o; }
    let sourd = false; F.surUnivers((v) => { if (!ctx.encore() || page.fixe || u === v) return; u = v; formulaire(); sourd = true; try { cadre.contentWindow.F.choisirUnivers(v); } catch (e) {} sourd = false; });

    /* les champs */
    let ouverte = 0; const cartes = $("#cartes", z);
    const google = ["Google", "Titre et description dans les résultats", [T("seo.title", "Titre", { max: 65 }), L("seo.description", "Description", { max: 158 }), P("seo._og", "Photo quand on partage le lien", { alt: false, point: false }), { t: "mot", n: "Google met parfois quelques jours à afficher un changement." }], `pages/${page.page}.json`];
    function formulaire() {
      const seo = brouillons[`pages/${page.page}.json`].donnees.seo; Object.defineProperty(seo, "_og", { configurable: true, enumerable: false, get: () => ({ image: seo.og_image }), set: (v) => (seo.og_image = v.image) });
      cartes.replaceChildren(...[...page.cartes, google].map(([titre, sous, champs, f], i) => {
        const e = document.createElement("section"); e.className = "a-carte e-carte" + (i === ouverte ? " ouverte" : ""); e.innerHTML = `<button class="e-titre" type="button" aria-expanded="${i === ouverte}"><span><b>${F.t(titre)}</b>${sous ? `<small>${F.t(sous)}</small>` : ""}</span>${A.ico("chevron")}</button><div class="e-corps"><div><div class="e-champs"></div></div></div>`;
        const o = brouillons[f || page.fichier].donnees, local = !f && page.racine; $(".e-champs", e).append(...C.fabriquer(champs.map((q) => (q.c ? { ...q, c: local ? chemin(q.c) : q.c.replace("$u", u) } : q)), o, (q, tout) => { if (tout) { const y = scrollY; formulaire(); scrollTo(0, y); } rafraichir(); etat(); }));
        $(".e-titre", e).addEventListener("click", () => ouvrir(e.classList.contains("ouverte") ? -1 : i)); return e;
      }));
    }
    const ouvrir = (i) => { ouverte = i; $$(".e-carte", cartes).forEach((e, k) => { e.classList.toggle("ouverte", k === i); $(".e-titre", e).setAttribute("aria-expanded", String(k === i)); if (k === i) $$(".c-champ", e).forEach((c) => c._montrer?.()); }); };

    /* l'aperçu */
    let ecran = "tel"; try { ecran = localStorage.getItem("admin-ecran") || (innerWidth > 1500 ? "pc" : "tel"); } catch (e) {}
    const tailler = () => { const W = fen.clientWidth, H = fen.clientHeight, l = ecran === "pc" ? 1280 : 390, k = Math.min(1, W / l); if (!W) return; fen.classList.toggle("tel", ecran === "tel"); cadre.style.width = l + "px"; cadre.style.height = H / k + "px"; cadre.style.transform = `scale(${k})`; cadre.style.marginLeft = Math.max(0, (W - l * k) / 2) + "px"; $$(".e-ecrans button", z).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.e === ecran))); };
    $$(".e-ecrans button", z).forEach((b) => b.addEventListener("click", () => { ecran = b.dataset.e; try { localStorage.setItem("admin-ecran", ecran); } catch (e) {} tailler(); })); const ro = new ResizeObserver(tailler); ro.observe(fen); ctx.quitter(() => ro.disconnect());
    let id = 0; const rafraichir = (ms = 260) => { clearTimeout(id); id = setTimeout(() => { try { cadre.contentWindow.F.rafraichir(); } catch (e) {} }, ms); };
    const net = (t) => F.fr(String(t || "")).replace(/[\s\u00a0]+/g, " ").trim().toLowerCase(), fichierDe = (s) => decodeURIComponent(String(s || "").split("/").pop().split("?")[0]).replace(/(-\d+)?\.\w+$/, "");
    cadre.addEventListener("load", () => {
      const w = cadre.contentWindow, d = w.document; if (!w.F) return; const st = d.createElement("style"); st.textContent = `html{scrollbar-width:thin}.fige .monte,.fige .point .mot,.fige .defile .mot{opacity:1!important;filter:none!important;transform:none!important;transition:none!important;animation:none!important}.fige .rideau::before,.fige .rideau::after{display:none!important}.fige .rideau>img{transform:none!important;transition:none!important}.a-vise{outline:3px solid #257de0!important;outline-offset:6px;border-radius:10px;transition:outline-color .6s}[data-touche]:hover{outline:2px dashed rgba(37,125,224,.75);outline-offset:4px;border-radius:8px}`; d.head.append(st); setTimeout(() => d.documentElement.classList.add("fige"), 1600);
      w.F.surUnivers((v) => !sourd && !page.fixe && F.choisirUnivers(v));
      const cible = (e) => e.target.closest("h1,h2,h3,p,li,small,b,img,label,summary,.mot-photo,.cta-t,.vignette,figure") || e.target;
      d.addEventListener("click", (e) => {
        if (e.target.closest(".onglets, .interrupteur, .socle button, .coeur-liquide, summary, input, select, textarea, .ciel")) return; const c = cible(e); e.preventDefault(); e.stopPropagation(); const im = c.matches("img") ? c : c.querySelector("img"), t = net(c.getAttribute("aria-label") || c.textContent);
        const champs = $$("input:not([type=checkbox]), textarea", cartes), i = im && c.textContent.trim().length < 3 ? $$(".c-photo img", cartes).find((x) => fichierDe(x.src) === fichierDe(im.currentSrc || im.src)) : null; const x = i || (t && (champs.find((q) => net(q.value) === t) || champs.filter((q) => net(q.value).length > 3 && (t.includes(net(q.value)) || net(q.value).includes(t))).sort((a, b) => b.value.length - a.value.length)[0]));
        if (!x) { A.dire(im ? "Cette photo se change ailleurs." : "Ce texte n'est pas modifiable ici."); return; } const k = $$(".e-carte", cartes).indexOf(x.closest(".e-carte")); if (k !== ouverte) ouvrir(k); const pli = x.closest(".c-pli"); if (pli && !pli.classList.contains("ouvert")) $(".c-titre", pli).click(); z.classList.remove("voit-apercu");
        setTimeout(() => { x.scrollIntoView({ block: "center", behavior: F.calme ? "auto" : "smooth" }); (x.matches("img") ? x.closest(".c-cadre") : x).focus({ preventScroll: true }); }, 320);
      }, true);
    });
    // et dans l'autre sens : le champ choisi se montre dans l'aperçu
    cartes.addEventListener("focusin", (e) => { try { const d = cadre.contentWindow.document, v = net(e.target.value), ph = e.target.closest(".c-photo"), t = ph ? [...d.images].find((x) => fichierDe(x.currentSrc || x.src) === fichierDe($("img", ph).src) && x.offsetParent) : v.length > 2 && [...d.querySelectorAll("h1,h2,h3,p,li,summary,a,span,small")].find((x) => net(x.getAttribute("aria-label") || x.textContent) === v); $$(".a-vise", d).forEach((x) => x.classList.remove("a-vise")); if (t) { t.classList.add("a-vise"); setTimeout(() => t.classList.remove("a-vise"), 1800); const r = t.getBoundingClientRect(); if (r.top < 60 || r.bottom > cadre.contentWindow.innerHeight - 60) t.scrollIntoView({ block: "center", behavior: "smooth" }); } } catch (x) {} });
    $(".e-bascule button", z).addEventListener("click", (e) => { const o = z.classList.toggle("voit-apercu"); e.currentTarget.firstElementChild.textContent = o ? "Revenir aux champs" : "Voir l'aperçu"; scrollTo({ top: 0 }); requestAnimationFrame(tailler); });
    formulaire(); tailler(); etat(); ctx.animer.push(tailler); ctx.quitter(() => clearTimeout(id));

    /* ---------- Publier ---------- */
    async function publier(liste) {
      pub.classList.add("part"); pub.disabled = ann.disabled = true; const avance = (v) => pub.style.setProperty("--p", v.toFixed(2)); avance(0.06);
      try {
        const envoi = [], actuels = await Promise.all(liste.map((f) => D.lireJson("content/" + f)));
        if (actuels.some((x, i) => x.sha !== brouillons[liste[i]].sha && JSON.stringify(x.donnees) !== brouillons[liste[i]].origine) && !confirm("Ce contenu a été changé ailleurs depuis que tu as ouvert l'admin (par Claude, par exemple). Publier quand même ta version ?")) return false;
        const textes = liste.map((f) => [f, D.json(brouillons[f].donnees)]), photos = new Set(); textes.forEach((x) => { x[1] = x[1].replace(/blob:[^"]+/g, (b) => { const p = A.attentePhotos.get(b); if (!p) return b; photos.add(p); return p.chemin; }); envoi.push({ chemin: "content/" + x[0], texte: x[1] }); }); photos.forEach((p) => envoi.push({ chemin: p.chemin, blob: p.blob }));
        for (const f of liste.filter((x) => x.startsWith("pages/"))) { const neuf = JSON.parse(textes.find((x) => x[0] === f)[1]).seo; if (JSON.stringify(neuf) !== JSON.stringify(JSON.parse(brouillons[f].origine).seo)) { const html = f.slice(6).replace(".json", ".html"); envoi.push({ chemin: html, texte: D.enTete((await D.lire(html)).texte, neuf) }); } }
        await D.publier(`${page.nom} (admin)`, envoi, (v) => avance(0.08 + v * 0.92));
        textes.forEach(([f, t]) => { const d = JSON.parse(t), b = brouillons[f]; Object.keys(b.donnees).forEach((k) => delete b.donnees[k]); Object.assign(b.donnees, d); b.origine = JSON.stringify(d); b.sha = null; if (f === "accueil.json") relier(b.donnees); });
        await A.attendre(350); pub.classList.add("fait"); $("span", pub).textContent = "Publié"; setTimeout(() => { pub.classList.remove("part", "fait"); avance(0); $("span", pub).textContent = "Publier"; }, 1900);
        A.dire("Publié. Le site se met à jour, environ une minute…", "attente"); D.enLigne("content/" + textes[0][0], textes[0][1]).then((s) => A.dire(s ? `C'est en ligne (${s} s).` : "C'est publié, mais le site met plus de temps que d'habitude à se mettre à jour.")); Promise.all(liste.map(async (f) => (brouillons[f].sha = (await D.lire("content/" + f)).sha))).catch(() => {}); return true;
      } catch (e) { console.error(e); A.dire("Pas publié : " + (e.statut === 401 ? "ta connexion a expiré, reconnecte-toi." : e.message) + " Tes changements sont toujours là.", "erreur"); return false; } finally { if (!pub.classList.contains("fait")) { pub.classList.remove("part"); avance(0); } }
    }
  }

  ["accueil", "travail", "moi", "contact"].forEach((id) => (A.vues[id] = (z, ctx) => editer(z, ctx, PAGES[id])));
  A.vues.tarifs = async (z, ctx, id) => { await charger("tarifs.json"); const p = id && vus["tarifs.json"].projets.find((x) => x.id === id); return editer(z, ctx, p ? projet(p) : PAGES.tarifs); };
  A.vues.textes = (z, ctx, id) => {
    if (id === "confidentialite" || id === "mentions-legales") return editer(z, ctx, texteLegal(id, id === "confidentialite" ? "Confidentialité" : "Mentions légales"));
    ctx.titre("Textes légaux", "Obligatoires, en bas de chaque page"); z.innerHTML = [["mentions-legales", "Mentions légales", "Qui édite le site, l'hébergeur, les droits sur les photos."], ["confidentialite", "Confidentialité", "Ce que devient ce qu'on écrit dans le formulaire de contact."]].map(([p, t, d]) => A.carte(6, `<p class="a-doux" style="margin-bottom:18px">${F.t(d)}</p><a class="a-bouton leger" style="margin-top:auto;justify-self:start;align-self:start" href="#textes/${p}"><span>Modifier</span>${A.ico("fleche")}</a>`, { titre: t, lt: 3 })).join("");
  };

  /* ---------- Réglages ---------- */
  A.vues.reglages = async (z, ctx) => {
    ctx.titre("Réglages", "Mot de passe, galeries, statistiques"); await charger("site.json"); if (!ctx.encore()) return; const s = brouillons["site.json"], relie = A.galeries.relie();
    z.innerHTML = A.carte(6, `<form class="e-champs" id="r-mdp"><div class="c-champ"><label for="r1">Nouveau mot de passe (8 caractères au moins)</label><input id="r1" type="password" minlength="8" autocomplete="new-password" required></div><div class="c-champ"><label for="r2">Encore une fois</label><input id="r2" type="password" autocomplete="new-password" required></div><p class="erreur" role="alert"></p><button class="a-bouton plein" type="submit"><span>Changer le mot de passe</span></button></form>`, { titre: "Mot de passe de l'admin", sous: "Prends-en un long, que tu n'utilises nulle part ailleurs" })
      + A.carte(6, relie ? `<p class="a-doux" style="margin-bottom:16px">Cet appareil est relié au serveur des galeries : visites et galeries s'affichent sur le tableau de bord.</p><button class="a-bouton leger" type="button" id="r-delier" style="align-self:start"><span>Oublier sur cet appareil</span></button>` : `<p class="a-doux" style="margin-bottom:16px">Pas encore relié : va sur le tableau de bord et entre une fois le mot de passe des galeries.</p><a class="a-bouton leger" href="#tableau" style="align-self:start"><span>Relier</span></a>`, { titre: "Galeries et visites" })
      + A.carte(6, `<form class="e-champs" id="r-stat"><div class="c-champ"><label for="r3">Jeton Cloudflare Web Analytics</label><input id="r3" autocomplete="off" spellcheck="false" value="${F.h(s.donnees.statistiques_cloudflare || "")}"><small>32 caractères. Vide = pas de mesure des visites.</small></div><p class="erreur" role="alert"></p><button class="a-bouton leger" type="submit"><span>Enregistrer</span></button></form>`, { titre: "Mesure des visites", sous: "Anonyme, sans cookie" })
      + A.carte(6, `<ul class="a-fil"><li><i></i><a href="https://github.com/Nicolev24/Site-photo/commits/main" target="_blank" rel="noopener">Toutes les publications</a><small>GitHub</small></li><li><i></i><a href="https://search.google.com/search-console" target="_blank" rel="noopener">Ta place sur Google</a><small>Search Console</small></li><li><i></i><a href="https://dash.cloudflare.com" target="_blank" rel="noopener">Le serveur des galeries</a><small>Cloudflare</small></li></ul>`, { titre: "Ailleurs" });
    $("#r-delier")?.addEventListener("click", () => { localStorage.removeItem("galerie-admin-session"); localStorage.removeItem("galerie-admin-mdp"); A.recharger(); });
    $("#r-mdp").addEventListener("submit", async (e) => { e.preventDefault(); const f = e.target, err = $(".erreur", f), b = $("button", f); if (f.r1.value !== f.r2.value) { err.textContent = "Les deux ne correspondent pas."; return; } err.textContent = ""; b.disabled = true; A.dire("J'enregistre…", "attente"); try { await D.changerMotDePasse(f.r1.value); A.dire("Mot de passe changé. Il marche d'ici une minute."); f.reset(); } catch (x) { A.dire(x.message, "erreur"); } b.disabled = false; });
    $("#r-stat").addEventListener("submit", async (e) => { e.preventDefault(); const f = e.target, v = f.r3.value.trim(), err = $(".erreur", f); if (v && !/^[0-9a-f]{32}$/i.test(v)) { err.textContent = "Un jeton fait 32 caractères, de 0 à 9 et de a à f."; return; } err.textContent = ""; if (v) s.donnees.statistiques_cloudflare = v; else delete s.donnees.statistiques_cloudflare; try { const t = D.json(s.donnees); await D.publier("Mesure des visites (admin)", [{ chemin: "content/site.json", texte: t }]); s.origine = JSON.stringify(s.donnees); A.dire("Enregistré."); } catch (x) { A.dire(x.message, "erreur"); } });
  };
})();
