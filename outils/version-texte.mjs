// Ce que les moteurs de recherche lisent directement dans les pages HTML.
//
// Le site construit ses pages avec JavaScript à partir de content/*.json.
// Google sait l'exécuter, mais pas tous les robots, et jamais aussi vite.
// Ce script écrit donc dans chaque page :
// - une « version texte » du contenu (titres, tarifs, questions, photos avec
//   leur description) dans un <noscript>, entre les marqueurs
//   <!-- version-texte:debut --> et <!-- version-texte:fin --> ;
// - sur l'accueil, la fiche d'identité de l'entreprise pour Google
//   (données structurées JSON-LD : photographe à Ath, zone, formules et prix).
// Les visiteurs ne voient aucune différence : avec JavaScript, le contenu
// <noscript> est ignoré.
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

const h = (v) =>
  String(v == null ? "" : v)
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const petit = (t) => String(t || "").replace(/^./, (x) => x.toLowerCase());

function prixNumerique(prix) {
  const m = String(prix || "").replace(/\s/g, "").match(/^(\d+(?:[.,]\d+)?)€?$/);
  return m ? m[1].replace(",", ".") : null;
}
function prixDepart(p) {
  const prix = (p.formules || []).map((f) => Number(prixNumerique(f.prix))).filter((n) => n > 0);
  return prix.length ? `dès ${Math.min(...prix)} €` : "maquette offerte";
}

const [contact, manifeste, tarifs, accueil, site] = await Promise.all([
  lireJson("content/contact.json"),
  lireJson("content/images.json").catch(() => ({ images: {} })),
  lireJson("content/tarifs.json"),
  lireJson("content/accueil.json"),
  lireJson("content/site.json"),
]);
const images = manifeste.images || {};

// ---------- Morceaux communs ----------

const p = (t) => (t ? `<p>${h(t)}</p>` : "");
const h1 = (t) => `<h1>${h(t)}</h1>`;
const h2 = (t) => (t ? `<h2>${h(t)}</h2>` : "");
const h3 = (t) => (t ? `<h3>${h(t)}</h3>` : "");
const ul = (l) => (l.length ? `<ul>${l.map((x) => `<li>${x}</li>`).join("")}</ul>` : "");
const a = (href, t) => `<a href="${h(href)}">${h(t)}</a>`;
const img = (photo) => {
  if (!photo || !photo.image) return "";
  const m = images[photo.image];
  return `<img src="${h(photo.image)}" alt="${h(photo.alt)}"${m ? ` width="${m.l}" height="${m.h}"` : ""} loading="lazy" />`;
};
const menu = () => `<nav>${[["index.html", "Accueil"], ["travail.html", "Mon travail"], ["services.html", "Tarifs"], ["moi.html", "Qui suis-je"], ["contact.html", "Contact"], ["galerie/index.html", "Espace client"]].map(([u, t]) => a(u, t)).join(" · ")}</nav>`;
const coordonnees = () => ul([`E-mail : ${a(`mailto:${contact.email}`, contact.email)}`, contact.whatsapp_url ? a(contact.whatsapp_url, "Écrire sur WhatsApp") : "", `Instagram : ${a(contact.instagram_url, contact.instagram_handle)}`, `Zone : ${h(contact.zone)}`].filter(Boolean));
const deplacement = () => `${tarifs.deplacement.nom} : ${petit(tarifs.deplacement.prix)}, ${tarifs.deplacement.detail}.`;
const projetsDe = (u) => (tarifs.projets || []).filter((x) => x.univers === u);
const listeProjets = (u) => ul(projetsDe(u).map((x) => `${a(`${x.page}.html`, x.nom)} : ${h(x.pourqui)} (${h(prixDepart(x))})`));

// ---------- Le texte de chaque page ----------

const PAGES = {
  // l'accueil a déjà son grand titre dans la page
  index: () => [
    ...Object.keys(UNIVERS).flatMap((u) => [h2(UNIVERS[u]), p(accueil.ouverture[u]), listeProjets(u), ...(accueil.travail[u] || []).map(img)]),
    h2(accueil.fin.titre), p(accueil.fin.note), coordonnees(), menu(),
  ],
  travail: (d) => [
    h1("Mon travail, photographe à Ath"),
    ...Object.keys(UNIVERS).flatMap((u) => [h2(d[u].titre), p(d[u].texte), ...d[u].chapitres.flatMap((c) => [h3(`${c.sujet} : ${c.titre}`), p(c.texte), img(c.grande), img(c.petite)])]),
    `<p>${a("services.html", d.fin.bouton)} · ${a(contact.instagram_url, `${d.fin.instagram} (${contact.instagram_handle})`)}</p>`,
  ],
  services: (d) => [
    h1(`${d.titre}, photographe à Ath`),
    ...Object.keys(UNIVERS).flatMap((u) => [h2(UNIVERS[u]), listeProjets(u)]),
    p(`Toujours compris : ${tarifs.inclus.join(", ")}.`), p(deplacement()),
    ...Object.keys(UNIVERS).flatMap((u) => [h2(`Questions fréquentes, ${UNIVERS[u].toLowerCase()}`), ...((tarifs.faq || {})[u] || []).filter((q) => q.question).flatMap((q) => [h3(q.question), p(q.answer)])]),
    p(tarifs.mention_tva),
  ],
  moi: (d) => [
    h1("Qui suis-je, photographe à Ath"),
    ...Object.keys(UNIVERS).flatMap((u, i) => [h2(`${d[u].titre}, ${UNIVERS[u].toLowerCase()}`), p(d[u].texte), p(d[u].suite), i ? "" : img(d[u].photo), h3(d[u].facon.titre), p(d[u].facon.texte), p(d[u].facon.suite), img(d[u].facon.grande), img(d[u].facon.petite)]),
    `<p>${a("contact.html", d.fin.bouton)}</p>`,
  ],
  contact: (d) => [h1(`${d.titre}, photographe à Ath`), coordonnees(), p(`Réponse : ${petit(contact.response_delay)}.`)],
};

function projet(d) {
  const x = tarifs.projets.find((q) => q.id === d.projet);
  if (!x) return [];
  const r = tarifs.recit[x.univers];
  return [
    h1(`${x.nom}, tarifs du photographe à Ath`), p(x.pourqui), p(x.promesse), img(x.photo),
    ...(x.formules || []).flatMap((f) => [h2(`${f.nom} : ${f.prix}`), p(f.duree), ul((f.inclus || []).map(h))]),
    x.devis_seulement ? p("Un prix fixe, donné avant de commencer, après une maquette offerte.") : "",
    (x.facteurs || []).length ? h2("Ce qui fait varier le prix") + ul(x.facteurs.map(h)) : "",
    ...(x.pendant ? [h2(r.avant_titre), p(r.avant), h2(x.pendant.titre), p(x.pendant.texte), ...(x.pendant.photos || []).map(img), h2(r.apres_titre), p(r.apres)] : []),
    h2("Ce que vous recevez"), ul((x.recevez || []).map((q) => `${h(q.titre)} : ${h(q.texte)}`)),
    (x.exemples || []).length ? h2("Exemples") + ul(x.exemples.map((q) => `${h(q.titre)} : ${h(q.texte)}`)) : "",
    (x.etapes || []).length ? h2("Comment ça se passe") + ul(x.etapes.map((q) => `${h(q.titre)} : ${h(q.texte)}`)) : "",
    x.devis_seulement ? "" : p(deplacement()), ...(x.options || []).filter((o) => o.nom).map((o) => p(`${o.nom} : ${o.prix} ${o.detail || ""}`)), p(x.note), p(tarifs.mention_tva),
    `<p>${a(`contact.html?pour=${x.univers}`, "Me contacter")} · ${a("services.html", "Tous les tarifs")}</p>`,
  ];
}
const texteJuridique = (d) => [h1(d.titre), p(d.texte), ...d.blocs.map((b) => (b.type === "titre" ? h2(b.texte) : b.type === "liste" ? ul(b.lignes.map(h)) : p(b.texte)))];
const morceaux = (slug, d) => (PAGES[slug] ? PAGES[slug](d) : d.projet ? projet(d) : d.blocs ? texteJuridique(d) : null);

// ---------- Fiche d'identité pour Google (accueil) ----------

async function donneesStructurees() {
  const seo = (await lireJson("content/pages/index.json")).seo || {};
  const offres = [];
  for (const x of tarifs.projets || []) {
    for (const f of x.formules || []) {
      const prix = prixNumerique(f.prix);
      if (!prix) continue;
      offres.push({
        "@type": "Offer",
        name: /^(événement|séance|formule|site|pack)/i.test(f.nom) ? f.nom : `${x.nom} — ${f.nom}`,
        category: UNIVERS[x.univers] || undefined,
        price: prix,
        priceCurrency: "EUR",
        url: `${SITE}${x.page}.html`,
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
    description: seo.description || undefined,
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

// ---------- Ce qui part tout de suite (contenus et première photo) ----------
// Sans attendre que la page se construise : les grandes photos arrivent 1 à 2 s plus tôt sur téléphone.

const premiere = (image, sizes) => { const m = images[image]; return image ? { src: image, l: m?.l, h: m?.h, tailles: m?.tailles || [], sizes } : undefined; };
function avance(slug, d) {
  const u = (f) => Object.fromEntries(Object.keys(UNIVERS).map((x) => [x, f(x)]).filter(([, v]) => v));
  if (slug === "index") return { lire: ["accueil.json"] };
  if (slug === "travail") return { lire: ["pages/travail.json", "contact.json"], photos: u((x) => premiere(d[x].chapitres[0]?.grande?.image, "(max-width: 899px) 94vw, 44vw")) };
  if (slug === "services") return { lire: ["tarifs.json", "pages/services.json"], photos: u((x) => premiere(projetsDe(x)[0]?.photo_liste?.image, "100vw")), tel: true };
  if (slug === "moi") return { lire: ["pages/moi.json"], photos: u((x) => premiere(d[x].photo?.image, "(max-width: 899px) 100vw, 40vw")) };
  if (slug === "contact") return { lire: ["tarifs.json", "contact.json", "pages/contact.json"] };
  if (d.projet) return { lire: ["tarifs.json"], photos: { tous: premiere(tarifs.projets.find((q) => q.id === d.projet)?.photo?.image, "100vw") } };
  return { lire: [`pages/${slug}.json`] };
}

// ---------- Écriture dans les pages ----------

const DEBUT = "<!-- version-texte:debut -->", FIN = "<!-- version-texte:fin -->";
const AVANCE = /<!-- avance:debut -->[\s\S]*?<!-- avance:fin -->/;

for (const { slug } of site.pages || []) {
  const fichier = `${slug}.html`;
  let html, page;
  try {
    [html, page] = [await fs.readFile(abs(fichier), "utf8"), await lireJson(`content/pages/${slug}.json`)];
  } catch (e) {
    console.log(`⚠ ${fichier} : ${e.message}`);
    continue;
  }
  const i = html.indexOf(DEBUT), j = html.indexOf(FIN), liste = morceaux(slug, page);
  if (i < 0 || j < i || !liste) {
    console.log(`⚠ ${fichier} : pas de version texte (marqueurs ou contenu introuvables)`);
    continue;
  }
  let nouveau = `${html.slice(0, i)}${DEBUT}<noscript>\n${liste.filter(Boolean).join("\n")}\n</noscript>${html.slice(j)}`;
  nouveau = nouveau.replace(AVANCE, () => `<!-- avance:debut --><script>F.avance(${JSON.stringify(avance(slug, page)).replace(/</g, "\\u003c")});</script><!-- avance:fin -->`);
  if (slug === "index") {
    const ld = JSON.stringify(await donneesStructurees(), null, 2).replace(/</g, "\\u003c");
    nouveau = nouveau.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => `<script type="application/ld+json">\n${ld}\n</script>`);
  }
  if (nouveau !== html) {
    await fs.writeFile(abs(fichier), nouveau);
    console.log(`${fichier} : version texte mise à jour`);
  }
}
