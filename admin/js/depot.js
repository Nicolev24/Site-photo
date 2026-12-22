/* ============================================================
   ADMIN — le dépôt GitHub : se connecter, lire, publier.
   Le jeton GitHub est chiffré par le mot de passe de Nicolas dans admin/auth.json
   (AES-GCM + PBKDF2). Le dépôt est public : tout repose sur la force du mot de passe.
   Publier = un seul commit pour toute la page (textes, photos, en-tête Google).
   ============================================================ */
(function () {
  "use strict";
  const A = (window.A = window.A || {}), D = (A.depot = {});
  const DEPOT = "/repos/Nicolev24/Site-photo", BRANCHE = "main", CLE = "site-photo-admin-token", TOURS = 600000;
  const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));
  A.attendre = attendre;

  D.jeton = () => localStorage.getItem(CLE);
  D.oublier = () => localStorage.removeItem(CLE);

  async function demander(chemin, options = {}) {
    const res = await fetch("https://api.github.com" + DEPOT + chemin, { cache: "no-store", ...options, headers: { Authorization: `Bearer ${D.jeton()}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" } });
    if (!res.ok) { const c = await res.json().catch(() => ({})); throw Object.assign(new Error(c.message || `GitHub répond ${res.status}`), { statut: res.status }); }
    return res.status === 204 ? null : res.json();
  }
  D.demander = demander;

  /* ---------- Connexion ---------- */
  const b64 = (o) => { let s = ""; for (let i = 0; i < o.length; i += 32768) s += String.fromCharCode(...o.subarray(i, i + 32768)); return btoa(s); }, octets = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
  async function clef(mdp, sel, tours) {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(mdp), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt: sel, iterations: tours, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  D.coffre = () => fetch("auth.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  /** Mot de passe → jeton. Une erreur = mauvais mot de passe. */
  D.ouvrir = async (mdp) => {
    const c = await D.coffre(), k = await clef(mdp, octets(c.salt), c.iterations || TOURS);
    localStorage.setItem(CLE, new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: octets(c.iv) }, k, octets(c.ciphertext))));
  };
  D.essayerJeton = async (jeton) => { localStorage.setItem(CLE, jeton); try { await demander(""); } catch (e) { D.oublier(); throw e; } };
  /** Choisir ou changer le mot de passe : le jeton est rechiffré. */
  D.changerMotDePasse = async (mdp) => {
    const sel = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), k = await clef(mdp, sel, TOURS), c = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, new TextEncoder().encode(D.jeton()));
    await D.publier("Changement du mot de passe d'administration", [{ chemin: "admin/auth.json", texte: json({ salt: b64(sel), iv: b64(iv), ciphertext: b64(new Uint8Array(c)), iterations: TOURS }) }]);
  };

  /* ---------- Lire ---------- */
  const json = (o) => JSON.stringify(o, null, 2) + "\n"; D.json = json;
  D.lire = async (chemin) => { const d = await demander(`/contents/${chemin}?ref=${BRANCHE}`); return { sha: d.sha, texte: new TextDecoder().decode(octets(d.content.replace(/\n/g, ""))) }; };
  D.lireJson = async (chemin) => { const f = await D.lire(chemin); return { sha: f.sha, donnees: JSON.parse(f.texte) }; };
  D.historique = (n = 30) => demander(`/commits?sha=${BRANCHE}&per_page=${n}`);

  /* ---------- Publier ----------
     fichiers : [{ chemin, texte } | { chemin, blob }]. Tout part en un seul commit ; si GitHub refuse
     cette méthode, on retombe sur l'ancienne (un commit par fichier). suivi(0 → 1) : la barre avance. */
  const contenu = async (f) => (f.blob ? b64(new Uint8Array(await f.blob.arrayBuffer())) : b64(new TextEncoder().encode(f.texte)));
  D.publier = async (message, fichiers, suivi = () => {}) => {
    const n = fichiers.length + 2; let fait = 0; const pas = () => suivi(Math.min(1, ++fait / n)), arbre = [], poster = (c, corps, method = "POST") => demander(c, { method, body: JSON.stringify(corps) });
    try {
      for (const f of fichiers) { arbre.push({ path: f.chemin, mode: "100644", type: "blob", sha: (await poster("/git/blobs", { content: await contenu(f), encoding: "base64" })).sha }); pas(); }
    } catch (e) { if (![403, 404].includes(e.statut)) throw e; return unParUn(message, fichiers, suivi); }
    for (let essai = 0; ; essai++) {
      const parent = (await demander(`/git/ref/heads/${BRANCHE}`)).object.sha, base = (await demander(`/git/commits/${parent}`)).tree.sha, t = await poster("/git/trees", { base_tree: base, tree: arbre }); if (!essai) pas();
      const c = await poster("/git/commits", { message, tree: t.sha, parents: [parent] });
      // le robot a pu publier entre-temps : on repart de la dernière version, sans rien écraser
      try { await poster(`/git/refs/heads/${BRANCHE}`, { sha: c.sha, force: false }, "PATCH"); pas(); return c.sha; } catch (e) { if (![409, 422].includes(e.statut) || essai > 3) throw e; await attendre(700 * (essai + 1)); }
    }
  };
  async function unParUn(message, fichiers, suivi) {
    let i = 0, dernier;
    for (const f of fichiers) {
      for (let essai = 0; ; essai++) {
        const sha = await demander(`/contents/${f.chemin}?ref=${BRANCHE}`).then((d) => d.sha).catch(() => undefined);
        try { dernier = (await demander(`/contents/${f.chemin}`, { method: "PUT", body: JSON.stringify({ message, content: await contenu(f), branch: BRANCHE, sha }) })).commit.sha; break; } catch (e) { if (!(e.statut === 409 || /does not match/i.test(e.message)) || essai > 2) throw e; await attendre(600 * (essai + 1)); }
      }
      suivi(++i / fichiers.length);
    }
    return dernier;
  }

  /** Attend que le vrai site serve bien le nouveau contenu (environ une minute). */
  D.enLigne = async (chemin, texte, { max = 240000 } = {}) => {
    const t0 = Date.now(), net = (t) => t.replace(/\s+/g, "");
    while (Date.now() - t0 < max) {
      await attendre(6000); const t = await fetch(`${window.F.racine}${chemin}?v=${Date.now()}`, { cache: "no-store" }).then((r) => (r.ok ? r.text() : "")).catch(() => "");
      if (net(t) === net(texte)) return Math.round((Date.now() - t0) / 1000);
    }
    return 0;
  };

  /** Titre et description pour Google : écrits aussi dans le <head> de la page. */
  D.enTete = (html, seo) => {
    const h = window.F.h, [t, d, i] = [h(seo.title), h(seo.description), h(/^https?:/.test(seo.og_image) ? seo.og_image : "https://nicolasleveugle.be/" + seo.og_image)], r = (re, v) => (html = html.replace(re, (_, a, b) => a + v + b));
    r(/(<title>)[\s\S]*?(<\/title>)/, t); r(/(<meta name="description" content=")[^"]*(" \/>)/, d); r(/(<meta property="og:title" content=")[^"]*(" \/>)/, t); r(/(<meta property="og:description" content=")[^"]*(" \/>)/, d); r(/(<meta property="og:image" content=")[^"]*(" \/>)/, i);
    return html;
  };
})();
