/* ============================================================
   ADMIN — le serveur des galeries (Cloudflare) : statistiques de visite et galeries clients.
   Même connexion que l'admin des galeries ; le mot de passe n'est demandé qu'une fois par appareil.
   ============================================================ */
(function () {
  "use strict";
  const A = (window.A = window.A || {}), G = (A.galeries = {}), API = "https://galerie-api.nicoleveugle.workers.dev", SESSION = "galerie-admin-session", MDP = "galerie-admin-mdp";

  G.relie = () => !!(localStorage.getItem(SESSION) || localStorage.getItem(MDP));
  G.connecter = async (mdp) => {
    const r = await fetch(API + "/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: mdp }) }), c = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(c.error || "Connexion impossible."); localStorage.setItem(SESSION, c.token); localStorage.setItem(MDP, mdp);
  };
  async function appeler(chemin, deuxieme = false) {
    const refaire = async () => {
      localStorage.removeItem(SESSION); const mdp = localStorage.getItem(MDP), non = () => Object.assign(new Error("Connexion requise"), { connexion: true }); if (deuxieme || !mdp) throw non();
      try { await G.connecter(mdp); } catch (e) { localStorage.removeItem(MDP); throw non(); }
      return appeler(chemin, true);
    };
    const s = localStorage.getItem(SESSION); if (!s) return refaire();
    const r = await fetch(API + chemin, { headers: { Authorization: `Bearer ${s}` } }); if (r.status === 401) return refaire();
    if (!r.ok) { const c = await r.json().catch(() => ({})); throw Object.assign(new Error(c.error || `Le serveur répond ${r.status}`), { statut: r.status }); }
    return r.json();
  }
  G.liste = async () => (await appeler("/api/admin/galleries")).galleries;
  G.detail = (id) => appeler(`/api/admin/galleries/${encodeURIComponent(id)}`);
  G.photo = (g, fichier, taille = "thumb") => `${API}/api/gallery/${encodeURIComponent(g.token)}/photo/${encodeURIComponent(fichier)}?variant=${taille}`;

  /* ---------- Statistiques : la période choisie, et la même durée juste avant ---------- */
  const jourIso = (i) => new Date(Date.now() - i * 864e5).toISOString().slice(0, 10), lus = {};
  G.visites = async (jours, frais = false) => {
    if (lus[jours] && !frais && Date.now() - lus[jours].lu < 12e4) return lus[jours];
    const double = Math.min(90, jours * 2), [d, long] = await Promise.all([appeler(`/api/admin/stats?jours=${jours}`), double > jours ? appeler(`/api/admin/stats?jours=${double}`) : null]);
    const par = new Map((long || d).parJour.map((l) => [l.nom, l])), serie = (de) => Array.from({ length: jours }, (_, i) => { const j = jourIso(de + jours - 1 - i), l = par.get(j); return { jour: j, visites: l?.visites || 0, vues: l?.vues || 0 }; });
    const actuel = serie(0), avant = double >= jours * 2 ? serie(jours) : null, somme = (s, k) => s.reduce((t, x) => t + x[k], 0);
    const r = { lu: Date.now(), jours, actuel, avant, visites: somme(actuel, "visites"), vues: somme(actuel, "vues"), visitesAvant: avant && somme(avant, "visites"), vuesAvant: avant && somme(avant, "vues"), pages: d.pages, sources: d.sources, appareils: d.appareils, pays: d.pays };
    return (lus[jours] = r);
  };

  /* ---------- Des noms clairs ---------- */
  const SOURCES = [[/(^|\.)google\./, "Google"], [/instagram\.com$/, "Instagram"], [/facebook\.com$|fb\.me$/, "Facebook"], [/bing\.com$/, "Bing"], [/whatsapp/, "WhatsApp"], [/nicolasleveugle\.be$/, null]];
  G.nomSource = (h) => { if (!h) return "Lien direct"; const s = SOURCES.find(([re]) => re.test(h)); return s ? s[1] : h; };
  G.nomAppareil = (n) => ({ mobile: "Téléphone", desktop: "Ordinateur", tablet: "Tablette" }[n] || "Autre");
  G.nomPays = (c) => { try { return new Intl.DisplayNames(["fr"], { type: "region" }).of(c) || c; } catch (e) { return c || "Inconnu"; } };
  const PAGES = { "": "Accueil", index: "Accueil", travail: "Mon travail", services: "Tarifs", "tarifs-mariage": "Mariage", "tarifs-seance-photo": "Séance photo", "tarifs-evenement": "Événement", "tarifs-photos-commerce": "Photos de commerce", "tarifs-site-web": "Site web", moi: "Qui suis-je", contact: "Contact", "mentions-legales": "Mentions légales", confidentialite: "Confidentialité" };
  G.nomPage = (c) => { const s = String(c || "/").replace(/^\/|\.html$/g, ""); return PAGES[s] ?? (/^galerie/.test(s) ? "Galeries clients" : /^labo|^maquettes/.test(s) ? "Maquettes" : "/" + s); };
  /** Regroupe les lignes qui portent le même nom clair. */
  G.regrouper = (lignes, nommer, mesure) => { const m = new Map(); lignes.forEach((l) => { const n = nommer(l.nom); if (n) m.set(n, (m.get(n) || 0) + l[mesure]); }); return [...m].map(([nom, v]) => ({ nom, v })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v); };
})();
