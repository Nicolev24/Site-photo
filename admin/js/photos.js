/* ============================================================
   ADMIN — les photos : en choisir une (site, galerie client, cet appareil), en ajouter.
   Une photo ajoutée est réduite à 2600 px avant l'envoi ; le robot fabrique ensuite les tailles légères.
   Tant qu'on n'a pas publié, elle n'existe que dans ce navigateur (adresse « blob: »).
   ============================================================ */
(function () {
  "use strict";
  const A = window.A, F = window.F, { $, $$ } = F, P = (A.photos = {}), attente = (A.attentePhotos = new Map());
  const FICHIERS = ["accueil.json", "tarifs.json", "pages/travail.json", "pages/moi.json"], NOMS = { "accueil.json": "Accueil", "tarifs.json": "Tarifs", "pages/travail.json": "Mon travail", "pages/moi.json": "Qui suis-je" };
  const DOSSIERS = [["mariages", "Mariages"], ["portraits", "Portraits et couples"], ["evenements", "Événements"], ["commerces", "Commerces"], ["uploads", "Ajoutées ici"], ["autres", "Autres"]];
  const dossier = (c) => (/portfolio\/(portraits|couples)/.test(c) ? "portraits" : /portfolio\/evenements/.test(c) ? "evenements" : /commerces|portfolio\/entreprises/.test(c) ? "commerces" : /uploads/.test(c) ? "uploads" : /mariages/.test(c) ? "mariages" : "autres");
  const simple = (t) => String(t || "photo").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "photo";
  P.simple = simple;

  /** Toutes les photos du site, et où chacune est affichée. */
  P.toutes = async () => {
    const v = "?v=" + Date.now(), lire = (f) => fetch(F.racine + "content/" + f + v, { cache: "no-store" }).then((r) => r.json()).catch(() => ({})), [m, ...c] = await Promise.all([lire("images.json"), ...FICHIERS.map(lire)]), ou = {}, alt = {};
    FICHIERS.forEach((f, i) => (function chercher(n) { if (Array.isArray(n)) return n.forEach(chercher); if (typeof n === "string") { if (/^images\//.test(n)) (ou[n] ||= new Set()).add(NOMS[f]); return; } if (n && typeof n === "object") { if (n.image && n.alt) alt[n.image] ||= n.alt; Object.values(n).forEach(chercher); } })(c[i]));
    return Object.entries(m.images || {}).map(([chemin, i]) => ({ chemin, l: i.l, h: i.h, dossier: dossier(chemin), pages: [...(ou[chemin] || [])], alt: alt[chemin] || "", vignette: F.racine + (i.tailles?.length ? chemin.replace(/^images\//, "images/tailles/").replace(/\.\w+$/, "") + `-${i.tailles[0]}.webp` : chemin) }));
  };
  P.vignette = (src) => (/^(blob:|https?:)/.test(src) ? src : F.racine + src.replace(/^images\//, "images/tailles/").replace(/\.\w+$/, "") + "-480.webp");

  /** Un fichier (appareil ou galerie) devient une photo prête à publier. */
  P.preparer = async (fichier, nom) => {
    const im = await createImageBitmap(fichier, { imageOrientation: "from-image" }).catch(() => { throw new Error("Cette photo ne s'ouvre pas ici. Essaie en JPEG."); }), k = Math.min(1, 2600 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, c.width, c.height); im.close(); const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.9)), url = URL.createObjectURL(blob);
    attente.set(url, { blob, chemin: `images/uploads/${Date.now()}-${simple(nom || fichier.name)}.jpg`, l: c.width, h: c.height }); return { image: url, alt: "", l: c.width, h: c.height };
  };

  /* ---------- La boîte de choix ---------- */
  P.choisir = ({ plusieurs = false } = {}) => new Promise((finir) => {
    const b = document.createElement("dialog"); b.className = "a-dialogue photos"; b.setAttribute("aria-label", "Choisir une photo"); let rendu = null;
    b.innerHTML = `<header><h2>${plusieurs ? "Choisis des photos" : "Choisis une photo"}</h2><label class="a-bouton plein petit">${A.ico("plus")}<span>Depuis cet appareil</span><input type="file" accept="image/*" ${plusieurs ? "multiple" : ""} hidden></label><button class="a-rond" type="button" data-fermer aria-label="Fermer">${A.ico("croix")}</button></header><div class="a-filtres"></div><div class="a-filtres sous" hidden></div><div class="a-planche"><p class="a-vide">Chargement…</p></div>${plusieurs ? `<footer><p class="a-doux"></p><button class="a-bouton plein" type="button" data-ok disabled><span>Ajouter</span></button></footer>` : ""}`;
    document.body.append(b); b.showModal(); const planche = $(".a-planche", b), filtres = $(".a-filtres", b), sous = $(".sous", b), choix = new Map(); let filtre = "site", l = [], gal = null, g0 = null;
    const fermer = (x) => { rendu = x; b.close(); }; b.addEventListener("close", () => { b.remove(); finir(rendu); }); b.addEventListener("click", (e) => { if (e.target === b || e.target.closest("[data-fermer]")) fermer(null); });
    const occupe = (t) => { b.classList.toggle("occupe", !!t); if (t) A.dire(t, "attente"); else $("#message").classList.remove("vu"); };
    $("input[type=file]", b).addEventListener("change", async (e) => { const f = [...e.target.files]; if (!f.length) return; occupe("Je prépare la photo…"); try { const r = []; for (const x of f) r.push(await P.preparer(x)); occupe(); fermer(r); } catch (x) { occupe(); A.dire(x.message, "erreur"); } });
    const carreau = (src, info, cle, prendre, marque = "") => { const c = document.createElement("button"); c.type = "button"; c.title = info; c.setAttribute("aria-label", info); c.innerHTML = `<img loading="lazy" alt="">${marque ? `<small>${F.t(marque)}</small>` : ""}<i>${A.ico("coche")}</i>`; $("img", c).src = src; c.classList.toggle("pris", choix.has(cle)); c.addEventListener("click", async () => { if (!plusieurs) { try { fermer([await prendre()]); } catch (x) { occupe(); A.dire(x.message, "erreur"); } return; } choix.has(cle) ? choix.delete(cle) : choix.set(cle, prendre); c.classList.toggle("pris", choix.has(cle)); const n = choix.size; $("footer p", b).textContent = n ? `${n} photo${n > 1 ? "s" : ""}` : ""; $("[data-ok]", b).disabled = !n; }); return c; };
    $("[data-ok]", b)?.addEventListener("click", async () => { try { const r = []; for (const f of choix.values()) r.push(await f()); fermer(r); } catch (x) { occupe(); A.dire(x.message, "erreur"); } });
    const bouton = (id, t, actif, f) => { const x = document.createElement("button"); x.type = "button"; x.textContent = t; x.setAttribute("aria-pressed", String(actif)); x.addEventListener("click", f); return x; };
    async function montrer() {
      const compte = (d) => l.filter((p) => p.dossier === d).length; filtres.replaceChildren(...[["site", "Sur le site"], ["tout", `Toutes (${l.length})`], ...DOSSIERS.filter(([d]) => compte(d)).map(([d, t]) => [d, t]), ["galeries", "Galeries clients"]].map(([id, t]) => bouton(id, t, id === filtre, () => { filtre = id; montrer(); }))); sous.hidden = filtre !== "galeries";
      if (filtre === "galeries") return galeries(); const v = l.filter((p) => filtre === "tout" || (filtre === "site" ? p.pages.length : p.dossier === filtre)); planche.replaceChildren(...v.map((p) => carreau(p.vignette, p.pages.length ? "Affichée sur : " + p.pages.join(", ") : "Pas affichée pour l'instant", p.chemin, async () => ({ image: p.chemin, alt: p.alt, l: p.l, h: p.h }), filtre === "site" ? "" : p.pages[0] || ""))); if (!v.length) planche.innerHTML = `<p class="a-vide">Aucune photo ici.</p>`;
    }
    async function galeries() {
      planche.innerHTML = `<p class="a-vide">Chargement…</p>`;
      try { gal ||= (await A.galeries.liste()).filter((g) => g.photoCount); } catch (e) { planche.innerHTML = `<p class="a-vide">${F.t(e.connexion ? "Relie d'abord tes galeries, depuis le tableau de bord." : e.message)}</p>`; return; } if (!gal.length) { planche.innerHTML = `<p class="a-vide">Aucune galerie avec des photos.</p>`; return; }
      g0 ||= gal[0]; sous.replaceChildren(...gal.map((g) => bouton(g.id, g.name || g.title, g === g0, () => { g0 = g; galeries(); }))); const g = g0, d = await A.galeries.detail(g.id).catch(() => ({ photos: [] })); if (g !== g0 || filtre !== "galeries") return; const coeur = new Set(d.favoris || []);
      planche.replaceChildren(...d.photos.map((p) => carreau(A.galeries.photo(g, p.filename), g.name || "", g.id + p.filename, async () => { occupe("Je copie la photo…"); const r = await fetch(A.galeries.photo(g, p.filename, "original")); if (!r.ok) throw new Error("Cette photo n'est plus dans la galerie."); const x = await P.preparer(await r.blob(), p.filename.replace(/^\d+-+/, "")); occupe(); return x; }, coeur.has(p.filename) ? "♥" : "")));
    }
    P.toutes().then((x) => { l = x.sort((a, b2) => (b2.dossier === "uploads") - (a.dossier === "uploads") || a.chemin.localeCompare(b2.chemin)); montrer(); });
  });

  /* ---------- La page « Photos du site » ---------- */
  A.vues.photos = async (z, ctx) => {
    ctx.titre("Photos du site", "Toutes les photos, et où elles sont affichées"); const ajout = document.createElement("label"); ajout.className = "a-bouton plein"; ajout.innerHTML = `${A.ico("plus")}<span>Ajouter des photos</span><input type="file" accept="image/*" multiple hidden>`; ctx.outils(ajout);
    const l = (await P.toutes()).sort((a, b) => (b.dossier === "uploads") - (a.dossier === "uploads") || a.chemin.localeCompare(b.chemin)); if (!ctx.encore()) return; let filtre = "site";
    z.innerHTML = A.carte(12, `<div class="a-filtres"></div><div class="a-planche grande"></div>`); const filtres = $(".a-filtres", z), planche = $(".a-planche", z);
    const montrer = () => {
      filtres.replaceChildren(...[["site", `Sur le site (${l.filter((p) => p.pages.length).length})`], ["libres", "Pas affichées"], ["tout", `Toutes (${l.length})`], ...DOSSIERS.filter(([d]) => l.some((p) => p.dossier === d))].map(([id, t]) => { const x = document.createElement("button"); x.type = "button"; x.textContent = t; x.setAttribute("aria-pressed", String(id === filtre)); x.addEventListener("click", () => { filtre = id; montrer(); }); return x; }));
      const v = l.filter((p) => filtre === "tout" || (filtre === "site" ? p.pages.length : filtre === "libres" ? !p.pages.length : p.dossier === filtre)); planche.innerHTML = v.length ? "" : `<p class="a-vide">Aucune photo ici.</p>`;
      v.forEach((p) => { const f = document.createElement("figure"); f.innerHTML = `<img loading="lazy" alt="${F.h(p.alt)}" style="aspect-ratio:${p.l}/${p.h}"><figcaption>${p.pages.length ? p.pages.map((x) => `<em class="ok">${F.t(x)}</em>`).join("") : `<em class="vide">Pas affichée</em>`}<small>${p.l} × ${p.h}</small></figcaption>`; $("img", f).src = p.vignette; planche.append(f); });
    };
    montrer();
    $("input", ajout).addEventListener("change", async (e) => {
      const f = [...e.target.files]; if (!f.length) return; ajout.classList.add("part");
      try { const e2 = []; for (const [i, x] of f.entries()) { A.dire(`Je prépare ${i + 1} sur ${f.length}…`, "attente"); e2.push(attente.get((await P.preparer(x)).image)); } A.dire("J'envoie…", "attente"); await A.depot.publier(`${f.length} photo${f.length > 1 ? "s" : ""} ajoutée${f.length > 1 ? "s" : ""} (admin)`, e2.map((x) => ({ chemin: x.chemin, blob: x.blob }))); A.dire(f.length > 1 ? "Photos ajoutées. Elles seront dans la liste d'ici deux minutes." : "Photo ajoutée. Elle sera dans la liste d'ici deux minutes."); } catch (x) { A.dire(x.message, "erreur"); } ajout.classList.remove("part"); e.target.value = "";
    });
  };
})();
