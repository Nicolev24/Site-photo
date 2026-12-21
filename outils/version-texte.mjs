// Ce que les moteurs de recherche lisent directement dans les pages HTML.
//
// Le site construit ses pages avec JavaScript à partir de content/*.json.
// Google sait l'exécuter, mais pas tous les robots, et jamais aussi vite.
// Ce script écrit donc dans chaque page :
// - une « version texte » du contenu (titres, tarifs, FAQ, photos avec leur
//   description) dans un <noscript>, entre les marqueurs
//   <!-- version-texte:debut --> et <!-- version-texte:fin --> ;
// - sur l'accueil, la fiche d'identité de l'entreprise pour Google
//   (données structurées JSON-LD : photographe à Ath, zone, formules et prix).
// Les visiteurs ne voient aucune différence : avec JavaScript, le contenu
// <noscript> est ignoré puis remplacé par la page normale.
//
// Lancé par .github/workflows/images.yml après chaque modification (donc
// aussi après un enregistrement dans l'admin). À la main :
// cd outils && node version-texte.mjs

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://nicolasleveugle.be/";
const abs = (p) => path.join(RACINE, p);
const lireJson = async (p) => JSON.parse(await fs.readFile(abs(p), "utf8"));

// Zone desservie annoncée à Google (même zone que sur la fiche Google).
const ZONES = [
  { "@type": "City", name: "Ath" },
  { "@type": "AdministrativeArea", name: "Wallonie" },
  { "@type": "City", name: "Bruxelles" },
];

const UNIVERS = { particuliers: "Particuliers", commerces: "Commerces" };

const echapper = (v) =>
  String(v == null ? "" : v)
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function prixDepartTexte(projet) {
  const prix = (projet.formules || []).map((f) => parseInt(String(f.prix || "").replace(/[^\d]/g, ""), 10)).filter((n) => n > 0);
  return prix.length ? `${Math.min(...prix)} €` : "";
}

function prixNumerique(prix) {
  const m = String(prix || "").replace(/\s/g, "").match(/^(\d+(?:[.,]\d+)?)€?$/);
  return m ? m[1].replace(",", ".") : null;
}

// ---------- Version texte d'une page ----------

function versionTexte(page, donnees) {
  const { contact, images } = donnees;
  let h1Fait = false;
  const titre = (texte, niveau = 2) => {
    if (!texte) return "";
    if (!h1Fait) {
      h1Fait = true;
      return `<h1>${echapper(texte)}</h1>`;
    }
    return `<h${niveau}>${echapper(texte)}</h${niveau}>`;
  };
  const suffixe = (s) => (s.tab && UNIVERS[s.tab] ? ` — ${UNIVERS[s.tab]}` : "");
  const img = (src, alt) => {
    if (!src) return "";
    const info = images[src];
    const dims = info ? ` width="${info.l}" height="${info.h}"` : "";
    return `<img src="${echapper(src)}" alt="${echapper(alt)}"${dims} loading="lazy" />`;
  };

  const morceaux = [];
  for (const s of page.sections || []) {
    const d = s.data || {};
    switch (s.type) {
      case "polaroids":
        morceaux.push(titre(d.eyebrow, 1));
        if (d.title) morceaux.push(`<p>${echapper(d.title)}</p>`);
        if (d.text) morceaux.push(`<p>${echapper(d.text)}</p>`);
        for (const p of d.panels || []) {
          morceaux.push(`<h2><a href="${echapper(p.href)}">${echapper(p.label)}${p.title ? ` : ${echapper(p.title)}` : ""}</a></h2>`);
          if (p.image) morceaux.push(img(p.image, p.alt));
        }
        break;
      case "onglets_tarifs":
        morceaux.push(titre(d.eyebrow, 1));
        if (d.title) morceaux.push(`<p>${echapper(d.title)}</p>`);
        for (const t of d.tabs || []) {
          morceaux.push(`<h2>${echapper(UNIVERS[t.id] || t.label)}</h2><p>${echapper(t.text)}</p>`);
          if (t.image) morceaux.push(img(t.image, t.alt));
        }
        break;
      case "texte":
        if (d.eyebrow) morceaux.push(`<p>${echapper(d.eyebrow)}</p>`);
        morceaux.push(titre(d.title));
        if (d.text) morceaux.push(`<p>${echapper(d.text)}</p>`);
        break;
      case "tarifs":
        morceaux.push(`<h2>Tarifs${echapper(suffixe(s))}</h2>`);
        for (const p of d.plans || []) {
          const prix = [p.price, p.price_suffix].filter(Boolean).join(" ");
          morceaux.push(`<h3>${echapper(p.title)} : ${echapper(prix)}</h3>`);
          if (p.subtitle) morceaux.push(`<p>${echapper(p.subtitle)}</p>`);
          morceaux.push(`<ul>${(p.features || []).map((f) => `<li>${echapper(f)}</li>`).join("")}</ul>`);
        }
        if (d.note) morceaux.push(`<p>${echapper(d.note)}</p>`);
        break;
      case "tarifs_projets": {
        const u = Object.keys(UNIVERS);
        morceaux.push(titre(d.title || "Tarifs", 1));
        if (d.text) morceaux.push(`<p>${echapper(d.text)}</p>`);
        for (const univers of u) {
          morceaux.push(`<h2>${echapper(UNIVERS[univers])}</h2>`);
          morceaux.push(`<ul>${(donnees.tarifs.projets || []).filter((p) => p.univers === univers).map((p) => `<li><a href="${echapper(p.page)}.html">${echapper(p.nom)}</a> : ${echapper(p.pourqui)}${prixDepartTexte(p) ? ` (dès ${echapper(prixDepartTexte(p))})` : ""}</li>`).join("")}</ul>`);
        }
        break;
      }
      case "tarifs_projet": {
        const p = (donnees.tarifs.projets || []).find((x) => x.id === d.projet);
        if (!p) break;
        morceaux.push(titre(`Tarifs ${p.nom}`, 1));
        if (p.pourqui) morceaux.push(`<p>${echapper(p.pourqui)}</p>`);
        if (p.promesse) morceaux.push(`<p>${echapper(p.promesse)}</p>`);
        if ((p.recevez || []).length) morceaux.push(`<h2>Ce que vous recevez</h2><ul>${p.recevez.map((r) => `<li>${echapper(r.titre)} : ${echapper(r.texte)}</li>`).join("")}</ul>`);
        if (p.devis_seulement) morceaux.push(`<p>Sur devis, après une maquette offerte.</p>`);
        for (const f of p.formules || []) {
          morceaux.push(`<h2>${echapper(f.nom)} : ${echapper(f.prix)}${f.detail_prix ? ` (${echapper(f.detail_prix)})` : ""}</h2>`);
          if (f.duree) morceaux.push(`<p>${echapper(f.duree)}</p>`);
          morceaux.push(`<ul>${(f.inclus || []).map((x) => `<li>${echapper(x)}</li>`).join("")}</ul>`);
        }
        if ((p.exemples || []).length) morceaux.push(`<h2>Exemples</h2><ul>${p.exemples.map((x) => `<li>${echapper(x.titre)} : ${echapper(x.texte)}</li>`).join("")}</ul>`);
        if ((p.facteurs || []).length) morceaux.push(`<h2>Ce qui fait varier le prix</h2><ul>${p.facteurs.map((x) => `<li>${echapper(x)}</li>`).join("")}</ul>`);
        if ((p.etapes || []).length) morceaux.push(`<h2>Comment ça se passe</h2><ol>${p.etapes.map((x) => `<li>${echapper(x.titre)} : ${echapper(x.texte)}</li>`).join("")}</ol>`);
        const options = p.devis_seulement ? [] : [...(p.options || []), donnees.tarifs.deplacement].filter((o) => o && o.nom);
        if (options.length) morceaux.push(`<h2>Options</h2><ul>${options.map((o) => `<li>${echapper(o.nom)} : ${echapper(o.prix)}${o.detail ? ` ${echapper(o.detail)}` : ""}</li>`).join("")}</ul>`);
        if (p.note) morceaux.push(`<p>${echapper(p.note)}</p>`);
        const faq = ((donnees.tarifs.faq || {})[p.univers] || []).filter((q) => q && q.question);
        if (faq.length) {
          morceaux.push(`<h2>Questions fréquentes</h2>`);
          for (const q of faq) morceaux.push(`<h3>${echapper(q.question)}</h3><p>${echapper(q.answer)}</p>`);
        }
        if (donnees.tarifs.mention_tva) morceaux.push(`<p>${echapper(donnees.tarifs.mention_tva)}</p>`);
        break;
      }
      case "faq":
        morceaux.push(`<h2>${echapper((d.title || "Questions fréquentes") + suffixe(s))}</h2>`);
        for (const q of d.items || []) {
          if (q.question) morceaux.push(`<h3>${echapper(q.question)}</h3><p>${echapper(q.answer)}</p>`);
        }
        break;
      case "cta":
      case "contact_bref":
        morceaux.push(titre(d.title));
        if (d.text) morceaux.push(`<p>${echapper(d.text)}</p>`);
        if (d.button_label) morceaux.push(`<p><a href="${echapper(d.button_href || "contact.html")}">${echapper(d.button_label)}</a></p>`);
        break;
      case "contact":
        morceaux.push(titre(d.coordonnees_title || "Coordonnées"));
        break;
      case "presentation":
      case "texte_duo":
        if (d.eyebrow) morceaux.push(d.titre_page ? titre(d.eyebrow) : `<p>${echapper(d.eyebrow)}</p>`);
        morceaux.push(titre(d.title));
        if (d.text) morceaux.push(`<p>${echapper(d.text)}</p>`);
        if (d.text_suite) morceaux.push(`<p>${echapper(d.text_suite)}</p>`);
        if (d.button_label) morceaux.push(`<p><a href="${echapper(d.button_href)}">${echapper(d.button_label)}</a></p>`);
        if (d.image) morceaux.push(img(d.image, d.alt));
        for (const p of d.photos || []) morceaux.push(img(p.image, p.alt));
        break;
      case "liens_photos":
        if (d.invitation) morceaux.push(`<p>${echapper(d.invitation)}</p>`);
        morceaux.push(`<ul>${(d.items || []).filter((i) => i && i.title).map((i) => `<li><a href="${echapper(i.href)}">${echapper(i.title)}</a> : ${echapper(i.text)}${i.image ? img(i.image, i.alt) : ""}</li>`).join("")}</ul>`);
        break;
      case "liens_site":
        morceaux.push(titre(d.title));
        morceaux.push(`<ul>${(d.items || []).filter((i) => i && i.title).map((i) => `<li><a href="${echapper(i.href)}">${echapper(i.title)}</a> : ${echapper(i.text)}</li>`).join("")}</ul>`);
        break;
      case "conseils":
        morceaux.push(titre(d.title));
        for (const c of d.colonnes || []) {
          morceaux.push(`<h3>${echapper(c.titre)}</h3><ol>${(c.items || []).filter((i) => i && i.titre).map((i) => `<li><strong>${echapper(i.titre)}</strong> : ${echapper(i.texte)}</li>`).join("")}</ol>`);
        }
        break;
      case "citation":
        morceaux.push(`<blockquote><p>${echapper(d.text)}</p></blockquote>`);
        break;
      case "apercu_formules":
        morceaux.push(titre(d.title));
        morceaux.push(`<p><a href="services.html?pour=particuliers">${echapper(d.button_label || "Voir le détail")} (particuliers)</a> · <a href="services.html?pour=commerces">${echapper(d.button_label || "Voir le détail")} (commerces)</a></p>`);
        break;
      case "contact_canaux":
        morceaux.push(titre(d.title));
        if (d.text) morceaux.push(`<p>${echapper(d.text)}</p>`);
        morceaux.push(`<ul><li><a href="mailto:${echapper(contact.email)}">${echapper(contact.email)}</a></li><li><a href="${echapper(contact.instagram_url)}">${echapper(contact.instagram_handle)}</a></li></ul>`);
        break;
      case "reassurance":
        morceaux.push(`<ul>${(d.items || []).filter((i) => i && i.text).map((i) => `<li>${echapper(i.text)}</li>`).join("")}</ul>`);
        break;
      case "ouverture":
        if (d.eyebrow) morceaux.push(d.titre_page ? titre(d.eyebrow, 1) : `<p>${echapper(d.eyebrow)}</p>`);
        morceaux.push(titre(d.title));
        if (d.text) morceaux.push(`<p>${echapper(d.text)}</p>`);
        if (d.button_label) morceaux.push(`<p><a href="${echapper(d.button_href)}">${echapper(d.button_label)}</a></p>`);
        if (d.image) morceaux.push(img(d.image, d.alt));
        break;
      case "photo_pleine":
        morceaux.push(img(d.image, d.alt));
        if (d.button_label) morceaux.push(`<p><a href="${echapper(d.button_href)}">${echapper(d.button_label)}</a></p>`);
        break;
      case "bande_photos":
        morceaux.push((d.photos || []).map((p) => img(p.image, p.alt)).join(""));
        break;
      case "instagram":
        morceaux.push(titre(d.title));
        if (d.text) morceaux.push(`<p>${echapper(d.text)}</p>`);
        morceaux.push(`<p><a href="${echapper(contact.instagram_url)}">${echapper(d.button_label || "Voir mon Instagram")} (${echapper(contact.instagram_handle)})</a></p>`);
        morceaux.push((d.photos || []).map((p) => img(p.image, p.alt)).join(""));
        break;
      case "etapes":
        morceaux.push(`<h2>${echapper((d.title || "Comment ça se passe") + suffixe(s))}</h2>`);
        if (d.text) morceaux.push(`<p>${echapper(d.text)}</p>`);
        morceaux.push(`<ol>${(d.steps || []).map((e) => `<li><strong>${echapper(e.title)}</strong> : ${echapper(e.text)}</li>`).join("")}</ol>`);
        break;
      case "texte_juridique":
        for (const b of d.blocks || []) {
          if (b.type === "heading") morceaux.push(`<h2>${echapper(b.text)}</h2>`);
          else if (b.type === "liste") morceaux.push(`<ul>${(b.items || []).map((i) => `<li>${echapper(i)}</li>`).join("")}</ul>`);
          else morceaux.push(`<p>${echapper(b.text)}</p>`);
        }
        break;
      case "hero":
      case "texte_image":
        if (d.eyebrow) morceaux.push(`<p>${echapper(d.eyebrow)}</p>`);
        morceaux.push(titre([d.title_line1, d.title_line2, d.title].filter(Boolean).join(" ")));
        if (d.subtitle || d.text) morceaux.push(`<p>${echapper(d.subtitle || d.text)}</p>`);
        if (d.image) morceaux.push(img(d.image, d.alt));
        break;
      case "galerie_categories":
        morceaux.push(titre(d.title));
        if (d.text) morceaux.push(`<p>${echapper(d.text)}</p>`);
        break;
      default:
        break;
    }
    if (s.type === "contact" || s.type === "contact_bref") {
      morceaux.push(
        `<ul><li>Email : <a href="mailto:${echapper(contact.email)}">${echapper(contact.email)}</a></li>` +
          `<li>Instagram : <a href="${echapper(contact.instagram_url)}">${echapper(contact.instagram_handle)}</a></li>` +
          `<li>Zone : ${echapper(contact.zone)}</li></ul>`
      );
    }
  }
  return morceaux.filter(Boolean).join("\n");
}

// ---------- Fiche d'identité pour Google (accueil) ----------

async function donneesStructurees(donnees) {
  const { contact } = donnees;
  const accueil = await lireJson("content/pages/index.json");
  // Décembre 2026 : toutes les formules sont dans content/tarifs.json (une page par projet).
  const offres = [];
  for (const p of donnees.tarifs.projets || []) {
    for (const f of p.formules || []) {
      const prix = prixNumerique(f.prix);
      if (!prix) continue;
      offres.push({
        "@type": "Offer",
        name: /^(événement|séance|formule|site|pack)/i.test(f.nom) ? f.nom : `${p.nom} — ${f.nom}`,
        category: UNIVERS[p.univers] || undefined,
        price: prix,
        priceCurrency: "EUR",
        url: `${SITE}${p.page}.html`,
      });
    }
  }
  const minimum = offres.length ? Math.min(...offres.map((o) => Number(o.price))) : null;

  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${SITE}#photographe`,
    name: "Nicolas Leveugle Photographie",
    // nom affiché sur la fiche Google Business
    alternateName: "Nicolas Leveugle",
    description: (accueil.seo && accueil.seo.description) || undefined,
    url: SITE,
    image: `${SITE}images/hero.jpg`,
    logo: `${SITE}icones/icon-512.png`,
    email: contact.email,
    address: { "@type": "PostalAddress", addressLocality: "Ath", postalCode: "7800", addressRegion: "Hainaut", addressCountry: "BE" },
    areaServed: ZONES,
    priceRange: minimum ? `À partir de ${minimum} €` : undefined,
    founder: { "@type": "Person", name: "Nicolas Leveugle", jobTitle: "Photographe" },
    knowsAbout: ["Photographie de mariage", "Portrait", "Photographie de couple", "Photographie d'événement", "Photographie commerciale"],
    sameAs: [contact.instagram_url].filter(Boolean),
    hasOfferCatalog: offres.length ? { "@type": "OfferCatalog", name: "Formules photo", itemListElement: offres } : undefined,
  };
}

// ---------- Écriture dans les pages ----------

const DEBUT = "<!-- version-texte:debut -->";
const FIN = "<!-- version-texte:fin -->";

function remplacerEntre(html, debut, fin, contenu, ancre) {
  const i = html.indexOf(debut);
  const j = html.indexOf(fin);
  if (i !== -1 && j > i) return html.slice(0, i) + debut + contenu + fin + html.slice(j + fin.length);
  if (!html.includes(ancre)) return null;
  return html.replace(ancre, ancre + debut + contenu + fin);
}

const donnees = {
  contact: await lireJson("content/contact.json"),
  images: (await lireJson("content/images.json").catch(() => ({ images: {} }))).images || {},
  tarifs: await lireJson("content/tarifs.json").catch(() => ({ projets: [] })),
};
const site = await lireJson("content/site.json");

for (const { slug } of site.pages || []) {
  const fichier = `${slug}.html`;
  let html;
  try {
    html = await fs.readFile(abs(fichier), "utf8");
  } catch {
    continue;
  }
  const page = await lireJson(`content/pages/${slug}.json`);
  const texte = `<noscript>\n${versionTexte(page, donnees)}\n</noscript>`;
  let nouveau = remplacerEntre(html, DEBUT, FIN, texte, '<main id="sections-root">');
  // l'accueil (pile de Polaroïds) est écrit en HTML : pas de version texte, mais la fiche Google reste à jour
  if (nouveau == null && slug === "index") nouveau = html;
  if (nouveau == null) {
    console.log(`⚠ ${fichier} : <main id="sections-root"> introuvable, ignorée`);
    continue;
  }

  if (slug === "index") {
    const ld = JSON.stringify(await donneesStructurees(donnees), null, 2).replace(/</g, "\\u003c");
    const bloc = `<script type="application/ld+json">\n${ld}\n</script>`;
    nouveau = nouveau.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, bloc);
  }

  if (nouveau !== html) {
    await fs.writeFile(abs(fichier), nouveau);
    console.log(`${fichier} : version texte mise à jour`);
  }
}
