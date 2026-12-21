// Moteur de rendu générique : transforme un tableau de "sections" (issu de
// content/pages/<slug>.json, ou d'un brouillon non enregistré dans l'admin)
// en DOM. Utilisé à la fois par le site public (js/render.js) et par
// l'aperçu de l'admin (admin/preview.html) — même fonctions, donc aperçu
// toujours fidèle au rendu réel.
//
// `basePath` vaut "" sur les pages à la racine du site, "../" depuis /admin/.

// Univers affiché (« particuliers » ou « commerces »), ou null quand
// js/univers.js n'est pas chargé : tout s'affiche alors.
function universCourant() {
  return window.Univers ? window.Univers.courant() : null;
}

function estDeLUnivers(univers) {
  const u = universCourant();
  return !u || !univers || univers === u;
}

// Lien WhatsApp réglé dans l'admin (de préférence un lien court WhatsApp
// Business, wa.me/message/…, qui ne contient pas le numéro). On n'affiche
// jamais que « Écrire sur WhatsApp ».
function lienWhatsapp(contact) {
  const url = (contact && contact.whatsapp_url) || "";
  return /^https:\/\/(wa\.me|api\.whatsapp\.com|(www\.)?whatsapp\.com)\//.test(url) ? url : "";
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str == null ? "" : String(str);
  return div.innerHTML;
}

// Titre avec un mot mis en valeur : « Des moments *vrais* » → mot en italique doré.
function titreHtml(str) {
  return escapeHtml(str).replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function resolveHref(href, basePath) {
  if (!href) return "#";
  if (/^([a-z]+:)?\/\//i.test(href) || href.startsWith("mailto:") || href.startsWith("#")) {
    return href;
  }
  return basePath + href;
}

function resolveSrc(src, basePath) {
  if (!src) return "";
  if (/^([a-z]+:)?\/\//i.test(src)) return src;
  return basePath + src;
}

// Chaque fichier n'est chargé qu'une fois par visite : passer d'une page à
// l'autre (ou d'un univers à l'autre) est alors immédiat.
const CACHE_JSON = new Map();

function fetchJson(basePath, path) {
  const cle = basePath + path;
  if (!CACHE_JSON.has(cle)) {
    const promesse = fetch(cle, { cache: "no-cache" }).then((res) => {
      if (!res.ok) throw new Error(`Impossible de charger ${path} (${res.status})`);
      return res.json();
    });
    promesse.catch(() => CACHE_JSON.delete(cle));
    CACHE_JSON.set(cle, promesse);
  }
  return CACHE_JSON.get(cle);
}

// Versions allégées des photos (images/tailles/, listées dans
// content/images.json par outils/optimiser-images.mjs). Le navigateur choisit
// la plus petite qui reste nette sur son écran ; l'original fait partie du
// choix, donc un grand écran ou un écran Retina garde la qualité maximale.
let TAILLES_IMAGES = null;

async function chargerTaillesImages(basePath) {
  if (TAILLES_IMAGES) return;
  try {
    TAILLES_IMAGES = (await fetchJson(basePath, "content/images.json")).images || {};
  } catch {
    TAILLES_IMAGES = {};
  }
}

// Attributs srcset/sizes pour une photo du site, ou {} si elle n'a pas
// (encore) de versions allégées — l'original est alors utilisé seul.
function attributsTailles(src, basePath, sizes) {
  const info = TAILLES_IMAGES && TAILLES_IMAGES[src];
  if (!info || !info.tailles || !info.tailles.length) return {};
  const sansExt = src.slice("images/".length).replace(/\.[^.]+$/, "");
  const candidats = info.tailles.map((w) => `${basePath}images/tailles/${sansExt}-${w}.webp ${w}w`);
  candidats.push(`${resolveSrc(src, basePath)} ${info.l}w`);
  return { srcset: candidats.join(", "), sizes };
}

function attributsTaillesHtml(src, basePath, sizes) {
  const a = attributsTailles(src, basePath, sizes);
  return a.srcset ? ` srcset="${escapeHtml(a.srcset)}" sizes="${escapeHtml(a.sizes)}"` : "";
}

const TAILLES_PLEINE_LARGEUR = "100vw";

// Cadrage choisi dans l'admin : `position` (« 50% 30% ») dit quelle partie de
// la photo garder quand elle est rognée pour remplir son cadre, `zoom`
// (1 à 4) resserre le cadrage autour de ce même point. Comme le point fixe
// du zoom est aussi la position, le cadrage reste juste quelle que soit la
// taille du cadre (ordinateur ou téléphone).
function styleCadrage(photo) {
  const pos = /^\d+(\.\d+)?% \d+(\.\d+)?%$/.test(photo.position || "") ? photo.position : "50% 50%";
  const zoom = Math.min(4, Math.max(1, Number(photo.zoom) || 1));
  let style = `object-position:${pos}`;
  if (zoom > 1) style += `;transform:scale(${zoom});transform-origin:${pos}`;
  return style;
}

// <img> d'une photo du site : versions allégées, dimensions (pour que la page
// ne saute pas pendant le chargement) et cadrage choisi dans l'admin.
function imageHtml(photo, basePath, sizes, attrs = "") {
  const info = TAILLES_IMAGES && TAILLES_IMAGES[photo.image];
  const dims = info ? ` width="${info.l}" height="${info.h}"` : "";
  const cadrage = photo.position || photo.zoom ? ` style="${escapeHtml(styleCadrage(photo))}"` : "";
  return `<img src="${escapeHtml(resolveSrc(photo.image, basePath))}"${attributsTaillesHtml(photo.image, basePath, sizes)}${dims} alt="${escapeHtml(photo.alt || "")}"${cadrage} loading="lazy" decoding="async"${attrs} />`;
}

function photosRemplies(liste) {
  return (liste || []).filter((p) => p && p.image);
}

function el(tag, attrs = {}, html) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (v == null) return;
    if (k === "class") node.className = v;
    else node.setAttribute(k, v);
  });
  if (html != null) node.innerHTML = html;
  return node;
}

// ---------- Constructeurs par type de section ----------

function buildHero(data, basePath) {
  const section = el("section", { class: "hero" });
  const img = el("img", {
    src: resolveSrc(data.image, basePath),
    ...attributsTailles(data.image, basePath, TAILLES_PLEINE_LARGEUR),
    alt: data.alt || "",
    fetchpriority: "high",
  });
  section.appendChild(img);

  const content = el(
    "div",
    { class: "container hero-content" },
    `
    <span class="eyebrow" style="color:#f1ebe1">${escapeHtml(data.eyebrow)}</span>
    <h1>${escapeHtml(data.title_line1)}<br>${escapeHtml(data.title_line2)}</h1>
    <p>${escapeHtml(data.subtitle)}</p>
    <div class="hero-actions">
      <a href="${resolveHref(data.button_href, basePath)}" class="btn btn-primary">${escapeHtml(data.button_label)}</a>
    </div>
  `
  );
  section.appendChild(content);
  return section;
}

function buildTexteImage(data, basePath) {
  const section = el("section", {});
  const imgSide = data.image_side === "gauche" ? "gauche" : "droite";
  const textHtml = `
    <div style="order:${imgSide === "gauche" ? 2 : 1}">
      <span class="eyebrow">${escapeHtml(data.eyebrow)}</span>
      <h2>${titreHtml(data.title)}</h2>
      <p class="lead">${escapeHtml(data.text)}</p>
      ${data.button_label ? `<a href="${resolveHref(data.button_href, basePath)}" class="btn-secondary">${escapeHtml(data.button_label)}</a>` : ""}
      ${data.secondary_label ? `<a href="${resolveHref(data.secondary_href, basePath)}" style="margin-left:18px;font-size:0.9rem">${escapeHtml(data.secondary_label)}</a>` : ""}
    </div>
  `;
  const container = el("div", { class: "container two-col" }, textHtml);
  const img = el("img", {
    src: resolveSrc(data.image, basePath),
    ...attributsTailles(data.image, basePath, "(max-width: 860px) 100vw, 560px"),
    alt: data.alt || "",
    loading: "lazy",
    decoding: "async",
    style: `order:${imgSide === "gauche" ? 1 : 2}`,
  });
  container.appendChild(img);
  section.appendChild(container);
  return section;
}

function buildTexte(data) {
  const section = el("section", { class: "page-header" });
  section.appendChild(
    el(
      "div",
      { class: "container" },
      `
      <span class="eyebrow">${escapeHtml(data.eyebrow)}</span>
      <h1>${escapeHtml(data.title)}</h1>
      <p class="lead">${escapeHtml(data.text)}</p>
    `
    )
  );
  return section;
}

// ---------- Exemples de site (formules commerces) ----------
//
// Visuels qui montrent ce qu'on achète : un site vitrine sur ordinateur et
// téléphone ("site"), ou deux tirages photo + le site sur téléphone ("pack").
// Construits en HTML/CSS à partir des photos choisies dans l'admin (écran du
// site, tirages), pour pouvoir les changer. Toutes les tailles sont en
// unités du conteneur (cqw) : le visuel garde ses proportions partout.

function miniSite(m, basePath, tel) {
  const ecran = m.ecran || {};
  return `
    <div class="mq-site">
      <div class="mq-nav"><b>${escapeHtml(m.nom || "Votre commerce")}</b><span>${tel ? "☰" : "Accueil · Services · Horaires · Contact"}</span></div>
      <div class="mq-hero">
        ${ecran.image ? imageHtml(ecran, basePath, "(max-width: 860px) 60vw, 300px") : ""}
        <div class="mq-hero-texte"><b>${escapeHtml(m.titre || "Bienvenue chez vous")}</b>${tel ? "" : `<span>Un lieu, une équipe, un savoir-faire : tout ce qu'il faut savoir avant de passer la porte.</span>`}<i>Prendre rendez-vous</i></div>
      </div>
      <div class="mq-infos"><span><small>Horaires</small>Mardi – Samedi · 9h – 19h</span><span><small>Adresse</small>Rue du Centre, Ath</span>${tel ? "" : "<span><small>Téléphone</small>068 00 00 00</span>"}</div>
    </div>`;
}

function maquetteHtml(type, m, basePath) {
  m = m || {};
  if (type === "pack") {
    const tirage = (p, n) =>
      `<span class="mq-tirage mq-t${n}"><span class="mq-tirage-photo">${p && p.image ? imageHtml(p, basePath, "200px") : ""}</span></span>`;
    return `
      <div class="maquette maquette-pack" aria-hidden="true">
        ${tirage(m.tirage1, 1)}${tirage(m.tirage2, 2)}
        <span class="mq-plus">+</span>
        <div class="mq-tel">${miniSite(m, basePath, true)}</div>
      </div>`;
  }
  return `
    <div class="maquette maquette-site" aria-hidden="true">
      <div class="mq-portable"><div class="mq-ecran">${miniSite(m, basePath, false)}</div><div class="mq-socle"></div></div>
      <div class="mq-tel">${miniSite(m, basePath, true)}</div>
    </div>`;
}

function buildTarifs(data, basePath) {
  const section = el("section", { style: "padding:8px 0 64px" });
  const container = el("div", { class: "container" });
  const grid = el("div", { class: "pricing-grid" });

  (data.plans || []).forEach((plan) => {
    const card = el("div", { class: plan.highlight ? "price-card highlight" : "price-card" });
    let html = "";
    if (plan.visuel === "site" || plan.visuel === "pack") html = `<div class="price-card-photo">${maquetteHtml(plan.visuel, plan.maquette, basePath)}</div>`;
    else if (plan.image) html = `<div class="price-card-photo">${imageHtml(plan, basePath, "(max-width: 860px) 100vw, 380px")}</div>`;
    html += `<div class="price-card-head"><h3>${escapeHtml(plan.title)}</h3>`;
    if (plan.badge) html += `<span class="badge">${escapeHtml(plan.badge)}</span>`;
    html += `</div>`;
    html += `<div class="price-tag">${escapeHtml(plan.price)}`;
    if (plan.price_suffix) html += `<span> ${escapeHtml(plan.price_suffix)}</span>`;
    html += `</div>`;
    html += `<p class="price-card-sub">${escapeHtml(plan.subtitle || "")}</p><ul>`;
    (plan.features || []).forEach((f) => (html += `<li>${escapeHtml(f)}</li>`));
    html += `</ul>`;
    const btnClass = plan.highlight ? "btn btn-primary" : "btn btn-contour";
    // La page contact lit ?formule=… pour présélectionner la formule choisie.
    const lien = `${resolveHref("contact.html", basePath)}?formule=${encodeURIComponent(plan.title || "")}`;
    html += `<a href="${escapeHtml(lien)}" class="${btnClass}">${escapeHtml(plan.cta_label)}</a>`;
    card.innerHTML = html;
    grid.appendChild(card);
  });

  container.appendChild(grid);
  if (data.note) {
    container.appendChild(
      el("div", { class: "note-box" }, `<p style="margin:0">${escapeHtml(data.note)}</p>`)
    );
  }
  section.appendChild(container);
  return section;
}

function buildCta(data, basePath) {
  return el(
    "div",
    { class: "cta-band" },
    `
    <div class="cta-band-inner">
      <div>
        <h2>${titreHtml(data.title)}</h2>
        <p>${escapeHtml(data.text)}</p>
      </div>
      <a href="${resolveHref(data.button_href, basePath)}" class="btn btn-primary">${escapeHtml(data.button_label)}</a>
    </div>
  `
  );
}

// ---------- Accueil : deux Polaroïds posés sur la table ----------
//
// Un Polaroïd par univers (particuliers / commerces), légende écrite à la
// main. À l'arrivée, les tirages se posent puis « se développent » (d'un
// voile laiteux à la couleur). Au survol, le Polaroïd se redresse et se
// soulève. Au clic, il se redresse, puis sa photo sort du cadre et glisse
// jusqu'à sa place sur la page tarifs de cet univers (transition
// « ouverture », voir js/render.js et css/style.css). Sans JavaScript, ou si
// le visiteur a demandé moins d'animations, ce sont de simples liens.

function buildPolaroids(data, basePath) {
  const u = universCourant();
  const polaroids = (data.panels || []).slice(0, 2);
  // Pas de « développement » quand on revient d'une autre page du site : la
  // photo arrive déjà développée par la transition.
  const arrivee = !document.documentElement.dataset.transition;
  // Photo de fond plein écran (facultative) : cadrage ordinateur et cadrage téléphone.
  const f = data.fond && data.fond.image ? data.fond : null;
  const fond = f
    ? `<div class="polaroids-fond" aria-hidden="true"><img src="${resolveSrc(f.image, basePath)}"${attributsTaillesHtml(f.image, basePath, "(max-width: 860px) 300vw, 100vw")} alt="" style="--pos:${escapeHtml(f.position || "50% 50%")};--pos-tel:${escapeHtml(f.position_mobile || f.position || "50% 50%")}" fetchpriority="high" decoding="async" /></div>`
    : "";
  const section = el(
    "section",
    { class: `polaroids${f ? " avec-fond" : ""}${arrivee ? " polaroids-arrivee" : ""}` },
    `
    ${fond}
    <div class="container polaroids-grille">
      <div class="polaroids-texte">
        <h1 class="eyebrow">${escapeHtml(data.eyebrow)}</h1>
        <p class="polaroids-accroche">${titreHtml(data.title)}</p>
        ${data.text ? `<p class="polaroids-intro">${escapeHtml(data.text)}</p>` : ""}
      </div>
      <div class="polaroids-table">
        ${polaroids
          .map(
            (p, i) => `
        <a class="polaroid polaroid-${i + 1}" href="${resolveHref(p.href, basePath)}" data-univers="${escapeHtml(p.univers)}">
          ${i === 0 ? '<span class="polaroid-scotch" aria-hidden="true"></span>' : ""}
          <span class="polaroid-photo${p.univers === u ? " photo-univers" : ""}">
            <img src="${resolveSrc(p.image, basePath)}"${attributsTaillesHtml(p.image, basePath, "(max-width: 860px) 60vw, 320px")} alt="${escapeHtml(p.alt || "")}" style="${escapeHtml(styleCadrage(p))}" ${i === 0 ? 'fetchpriority="high"' : ""} decoding="async" />
          </span>
          <span class="polaroid-legende">
            <span class="polaroid-main">${escapeHtml(p.label)}</span>
            ${p.title ? `<span class="polaroid-sous">${escapeHtml(p.title)}</span>` : ""}
          </span>
        </a>`
          )
          .join("")}
        ${data.hint ? `<span class="polaroids-indice${data.hint_tel ? " indice-pc" : ""}">${escapeHtml(data.hint)}</span>` : ""}
        ${data.hint_tel ? `<span class="polaroids-indice indice-tel">${escapeHtml(data.hint_tel)}</span>` : ""}
      </div>
      ${data.cta_tel && data.cta_tel.button_label ? `<a href="${resolveHref(data.cta_tel.button_href, basePath)}" class="btn btn-verre polaroids-cta-tel">${escapeHtml(data.cta_tel.button_label)}</a>` : ""}
    </div>
  `
  );
  initPolaroids(section);
  return section;
}

function initPolaroids(section) {
  if (section.closest && section.closest(".admin-live-editor")) return;
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const polaroids = Array.from(section.querySelectorAll(".polaroid"));
  let enCours = false;

  const ouvrir = (href) => {
    if (typeof window.naviguerVers === "function") window.naviguerVers(href, { transition: "ouverture" });
    else window.location.href = href;
  };

  polaroids.forEach((polaroid) => {
    polaroid.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      if (enCours) return;
      enCours = true;
      if (window.Univers) {
        window.Univers.definir(polaroid.dataset.univers);
        window.Univers.confirmer();
      }
      // Seule la photo choisie voyage jusqu'à la page tarifs.
      section.querySelectorAll(".photo-univers").forEach((f) => f.classList.remove("photo-univers"));
      polaroid.querySelector(".polaroid-photo").classList.add("photo-univers");
      if (reduit) {
        ouvrir(polaroid.href);
        return;
      }
      // On « prend » le Polaroïd : il se redresse et vient au premier plan.
      section.classList.add("est-choisi");
      polaroid.classList.add("est-pris");
      setTimeout(() => ouvrir(polaroid.href), 380);
    });
  });

  // Retour arrière vers une page gardée en mémoire par le navigateur : on
  // repose les Polaroïds.
  window.addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    enCours = false;
    section.classList.remove("est-choisi");
    polaroids.forEach((p) => p.classList.remove("est-pris"));
  });
}

// ---------- Accueil : bloc contact ----------

async function buildContactBref(data, basePath) {
  const section = el("section", { class: "contact-bref" });
  const container = el(
    "div",
    { class: "container contact-bref-grid" },
    `
    <div>
      <span class="eyebrow">${escapeHtml(data.eyebrow)}</span>
      <h2>${titreHtml(data.title)}</h2>
      <p>${escapeHtml(data.text)}</p>
      <a href="${resolveHref(data.button_href, basePath)}" class="btn btn-primary">${escapeHtml(data.button_label)}</a>
    </div>
  `
  );
  const dl = el("dl", {});
  container.appendChild(dl);
  section.appendChild(container);

  try {
    const contact = await fetchJson(basePath, "content/contact.json");
    dl.innerHTML = `
      <dt>Email</dt><dd><a href="mailto:${escapeHtml(contact.email)}">${escapeHtml(contact.email)}</a></dd>
      <dt>Instagram</dt><dd><a href="${escapeHtml(contact.instagram_url)}" target="_blank" rel="noopener">${escapeHtml(contact.instagram_handle)}</a></dd>
      ${lienWhatsapp(contact) ? `<dt>WhatsApp</dt><dd><a href="${escapeHtml(lienWhatsapp(contact))}" target="_blank" rel="noopener">Écrire sur WhatsApp</a></dd>` : ""}
      <dt>Zone</dt><dd>${escapeHtml(contact.zone)}</dd>
    `;
  } catch (e) {
    console.error(e);
  }
  return section;
}

// ---------- Page tarifs : en-tête de l'univers ----------
//
// Titre de la page et photo de l'univers affiché (particuliers ou
// commerces). La photo est encadrée à une taille où elle reste parfaitement
// nette ; elle se pose en douceur à l'arrivée sur la page (voir le CSS).
// Les sections de la page qui portent un champ "tab" ne s'affichent que
// dans leur univers.

function buildOngletsTarifs(data, basePath) {
  const onglets = data.tabs || [];
  const u = universCourant();
  const t = onglets.find((o) => o.id === u) || onglets[0] || {};
  return el(
    "section",
    { class: "univers-entete" },
    `
    <div class="container univers-entete-grid">
      <div class="univers-entete-texte">
        <h1 class="eyebrow">${escapeHtml(data.eyebrow)}</h1>
        <p class="univers-entete-titre">${titreHtml(data.title)}</p>
        <p class="univers-entete-intro">${escapeHtml(t.text || "")}</p>
      </div>
      ${
        t.image
          ? `<figure class="univers-entete-photo">
        <img src="${resolveSrc(t.image, basePath)}"${attributsTaillesHtml(t.image, basePath, "(max-width: 860px) 100vw, 600px")} alt="${escapeHtml(t.alt || "")}" style="${escapeHtml(styleCadrage(t))}" fetchpriority="high" decoding="async" />
      </figure>`
          : ""
      }
    </div>
  `
  );
}

async function buildContact(data, basePath) {
  const section = el("section", { style: "padding-top:24px" });
  const container = el("div", { class: "container contact-grid" });

  const left = el("div", {}, `<h3>${escapeHtml(data.coordonnees_title)}</h3>`);
  const list = el("ul", { class: "contact-info-list" });
  left.appendChild(list);
  // Une photo par univers : celle des commerces si elle existe, sinon l'autre.
  const photo = universCourant() === "commerces" && data.photo_commerces && data.photo_commerces.image ? data.photo_commerces : data;
  if (photo.image) left.appendChild(el("figure", { class: "contact-photo" }, imageHtml(photo, basePath, "(max-width: 860px) 100vw, 480px")));

  const right = el(
    "div",
    {},
    `
    <h3>${escapeHtml(data.formulaire_title)}</h3>
  `
  );
  const form = el("form", { id: "contact-form", method: "post", novalidate: null });
  form.innerHTML = `
    <div>
      <label for="name">Nom</label>
      <input type="text" id="name" name="Nom" required />
    </div>
    <div>
      <label for="email">Email</label>
      <input type="email" id="email" name="Email" required />
    </div>
    <div>
      <label for="type">Formule souhaitée</label>
      <select id="type" name="Formule souhaitée"></select>
    </div>
    <div>
      <label for="message">Message</label>
      <textarea id="message" name="Message" required placeholder="Dites-m'en un peu plus sur votre projet, la date envisagée, le lieu..."></textarea>
    </div>
    <input type="text" name="_honey" class="champ-piege" tabindex="-1" autocomplete="off" aria-hidden="true" />
    <div class="consent-row">
      <input type="checkbox" id="consent" name="Consentement" required />
      <label for="consent">J'accepte que mes données soient utilisées pour me répondre, conformément à la <a href="${resolveHref("confidentialite.html", basePath)}">politique de confidentialité</a>.</label>
    </div>
    <button type="submit" class="btn btn-primary">Envoyer</button>
    <p class="form-note">Votre message m'arrive directement par email.</p>
    <p class="form-erreur" role="alert" hidden></p>
  `;
  right.appendChild(form);
  await remplirFormules(form.querySelector("#type"), basePath);

  try {
    const contact = await fetchJson(basePath, "content/contact.json");
    list.innerHTML = `
      <li>Email<br><a href="mailto:${escapeHtml(contact.email)}">${escapeHtml(contact.email)}</a></li>
      <li>Instagram<br><a href="${escapeHtml(contact.instagram_url)}" target="_blank" rel="noopener">${escapeHtml(contact.instagram_handle)}</a></li>
      ${lienWhatsapp(contact) ? `<li>WhatsApp<br><a href="${escapeHtml(lienWhatsapp(contact))}" target="_blank" rel="noopener">Écrire sur WhatsApp</a></li>` : ""}
      <li>Zone d'intervention<br>${escapeHtml(contact.zone)}</li>
      <li>Délai de réponse<br>${escapeHtml(contact.response_delay)}</li>
    `;
    activerEnvoi(form, contact.email);
    if (lienWhatsapp(contact)) {
      form.querySelector(".form-note").insertAdjacentHTML(
        "afterend",
        `<p class="form-whatsapp">Plus rapide ? <a href="${escapeHtml(lienWhatsapp(contact))}" target="_blank" rel="noopener">Écrivez-moi sur WhatsApp</a></p>`
      );
    }
  } catch (e) {
    console.error(e);
  }

  container.appendChild(left);
  container.appendChild(right);
  section.appendChild(container);
  return section;
}

// Envoi du formulaire de contact : le message part directement par email
// (service FormSubmit, sans compte : la première demande reçue contient un
// lien d'activation à cliquer une fois). En cas de souci, on propose
// d'écrire par email avec le message déjà rempli.
const ENVOI_FORMULAIRE = "https://formsubmit.co/ajax/";

function activerEnvoi(form, email) {
  const bouton = form.querySelector('button[type="submit"]');
  const erreur = form.querySelector(".form-erreur");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const champ = (nom) => (form.elements[nom] ? form.elements[nom].value.trim() : "");
    const donnees = {
      Nom: champ("Nom"),
      Email: champ("Email"),
      "Formule souhaitée": champ("Formule souhaitée"),
      Univers: universCourant() === "commerces" ? "Commerce" : "Particulier",
      Message: champ("Message"),
      _subject: `Nouvelle demande via le site : ${champ("Formule souhaitée") || "contact"}`,
      _replyto: champ("Email"),
      _template: "table",
      _captcha: "false",
      _honey: champ("_honey"),
    };
    bouton.disabled = true;
    bouton.textContent = "Envoi…";
    erreur.hidden = true;
    try {
      const res = await fetch(ENVOI_FORMULAIRE + encodeURIComponent(email), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(donnees),
      });
      const rep = await res.json().catch(() => ({}));
      if (!res.ok || String(rep.success) !== "true") throw new Error(rep.message || "envoi refusé");
      const prenom = donnees.Nom.split(" ")[0];
      form.replaceWith(
        el(
          "div",
          { class: "form-merci", role: "status" },
          `<p class="form-merci-titre">Merci${prenom ? ` ${escapeHtml(prenom)}` : ""} !</p>
          <p>Votre message est bien parti. Je vous réponds sous 48h, à l'adresse ${escapeHtml(donnees.Email)}.</p>`
        )
      );
    } catch (err) {
      console.error(err);
      const corps = `${donnees.Message}\n\n${donnees.Nom}\nFormule : ${donnees["Formule souhaitée"]}`;
      const lien = `mailto:${email}?subject=${encodeURIComponent(donnees._subject)}&body=${encodeURIComponent(corps)}`;
      erreur.innerHTML = `Le message n'a pas pu partir. <a href="${escapeHtml(lien)}">Envoyez-le plutôt par email</a> (il est déjà rempli).`;
      erreur.hidden = false;
      bouton.disabled = false;
      bouton.textContent = "Envoyer";
    }
  });
}

// Liste des formules du formulaire de contact : reprise de la page tarifs
// (un groupe par onglet), pour rester à jour quand les formules changent
// dans l'admin. Le lien « Choisir cette formule » ajoute ?formule=<nom>,
// qui est alors présélectionné.
async function remplirFormules(select, basePath) {
  const groupes = [];
  try {
    // Décembre 2026 : les formules viennent de content/tarifs.json (un groupe par projet).
    const tarifs = await chargerTarifs(basePath);
    (tarifs.projets || []).forEach((p) => {
      if (!estDeLUnivers(p.univers)) return;
      const titres = (p.formules || []).map((f) => f.nom).filter(Boolean);
      if (p.devis_seulement) titres.push("Site web (devis)");
      if (titres.length) groupes.push({ libelle: p.nom, titres });
    });
  } catch (e) {
    console.error(e);
  }

  groupes.forEach(({ libelle, titres }) => {
    const parent = libelle ? el("optgroup", { label: libelle }) : select;
    titres.forEach((t) => parent.appendChild(el("option", { value: t }, escapeHtml(t))));
    if (parent !== select) select.appendChild(parent);
  });

  const voulue = new URLSearchParams(window.location.search).get("formule");
  const messageVoulu = new URLSearchParams(window.location.search).get("message");
  const zoneMessage = select.closest("form")?.querySelector("#message");
  if (messageVoulu && zoneMessage && !zoneMessage.value) zoneMessage.value = messageVoulu.slice(0, 600) + "\n\n";
  if (voulue && !Array.from(select.options).some((o) => o.value === voulue)) {
    select.appendChild(el("option", { value: voulue }, escapeHtml(voulue)));
  }
  select.appendChild(el("option", { value: "Autre" }, "Autre / je ne sais pas encore"));
  select.value = voulue || "Autre";

  // Sur téléphone, le formulaire est sous les coordonnées : on y descend
  // directement quand le visiteur arrive depuis une formule.
  if (voulue && window.matchMedia("(max-width: 900px)").matches) {
    // On vise la colonne du formulaire (avec son titre), pas le formulaire seul.
    setTimeout(() => select.closest("form")?.parentElement?.scrollIntoView({ behavior: "smooth", block: "start" }), 400);
  }
}

// ---------- FAQ (questions fréquentes, en accordéon) ----------

function buildFaq(data) {
  const section = el("section", { class: "faq" });
  const container = el("div", { class: "container faq-inner" });
  let entete = "";
  if (data.eyebrow) entete += `<span class="eyebrow">${escapeHtml(data.eyebrow)}</span>`;
  if (data.title) entete += `<h2>${titreHtml(data.title)}</h2>`;
  container.appendChild(el("div", { class: "faq-entete" }, entete));

  const liste = el("div", { class: "faq-liste" });
  (data.items || []).forEach((item) => {
    if (!item.question) return;
    liste.appendChild(
      el(
        "details",
        { class: "faq-item" },
        `<summary>${escapeHtml(item.question)}<span class="faq-signe" aria-hidden="true"></span></summary>
        <p>${escapeHtml(item.answer)}</p>`
      )
    );
  });
  container.appendChild(liste);
  section.appendChild(container);
  return section;
}

function buildTexteJuridique(data) {
  const section = el("section", { style: "padding-top:0" });
  const container = el("div", { class: "container legal-content" });
  (data.blocks || []).forEach((block) => {
    if (block.type === "heading") {
      container.appendChild(el("h2", {}, escapeHtml(block.text)));
    } else if (block.type === "liste") {
      const ul = el("ul", {});
      (block.items || []).forEach((item) => ul.appendChild(el("li", {}, escapeHtml(item))));
      container.appendChild(ul);
    } else {
      container.appendChild(el("p", {}, escapeHtml(block.text)));
    }
  });
  section.appendChild(container);
  return section;
}

// ---------- Les photos, partout sur le site ----------
//
// Le portfolio complet est sur Instagram : sur le site, les photos
// accompagnent le texte. Jamais de légende sous une photo.

// « Qui je suis » : portrait en Polaroïd (rappel de l'accueil) et texte.
function buildPresentation(data, basePath) {
  const titre = data.titre_page
    ? `<h1 class="eyebrow">${escapeHtml(data.eyebrow)}</h1>`
    : data.eyebrow
    ? `<span class="eyebrow">${escapeHtml(data.eyebrow)}</span>`
    : "";
  return el(
    "section",
    { class: `presentation${data.image ? "" : " sans-photo"}` },
    `
    <div class="container presentation-grille">
      ${
        data.image
          ? `<figure class="presentation-polaroid">
        <span class="polaroid-scotch" aria-hidden="true"></span>
        <span class="presentation-photo">${imageHtml(data, basePath, "(max-width: 860px) 70vw, 360px")}</span>
      </figure>`
          : ""
      }
      <div class="presentation-texte">
        ${titre}
        <h2>${titreHtml(data.title)}</h2>
        ${data.text ? `<p class="lead">${escapeHtml(data.text)}</p>` : ""}
        ${data.text_suite ? `<p class="presentation-suite">${escapeHtml(data.text_suite)}</p>` : ""}
        ${data.button_label ? `<a href="${resolveHref(data.button_href, basePath)}" class="btn-secondary">${escapeHtml(data.button_label)}</a>` : ""}
      </div>
    </div>
  `
  );
}

// Ouverture de page : une grande photo en portrait d'un côté (sur toute la
// hauteur, jusqu'au bord de l'écran), le titre, une phrase et un bouton de
// l'autre. C'est la photo choisie sur l'accueil qui vient s'y poser (transition
// « ouverture ») : on y met donc la même photo que dans le Polaroïd.
function buildOuverture(data, basePath) {
  const droite = data.image_side === "droite";
  const titre = data.titre_page
    ? `<h1 class="eyebrow">${escapeHtml(data.eyebrow)}</h1>`
    : data.eyebrow
    ? `<span class="eyebrow">${escapeHtml(data.eyebrow)}</span>`
    : "";
  return el(
    "section",
    { class: `ouverture${droite ? " photo-a-droite" : ""}${data.image ? "" : " sans-photo"}` },
    `
    <div class="ouverture-grille">
      ${data.image ? `<figure class="ouverture-photo photo-univers">${imageHtml(data, basePath, "(max-width: 860px) 100vw, 50vw", ' fetchpriority="high"')}</figure>` : ""}
      <div class="ouverture-texte">
        ${titre}
        <h2>${titreHtml(data.title)}</h2>
        ${data.text ? `<p class="lead">${escapeHtml(data.text)}</p>` : ""}
        ${data.button_label ? `<a href="${resolveHref(data.button_href, basePath)}" class="btn btn-fantome">${escapeHtml(data.button_label)}</a>` : ""}
      </div>
    </div>
  `
  );
}

// Bandeau de confiance : quelques faits courts, sobres, sur une ligne.
function buildReassurance(data) {
  const items = (data.items || []).map((i) => (i && i.text) || "").filter(Boolean);
  if (!items.length) return null;
  return el(
    "section",
    { class: "reassurance" },
    `<div class="container"><ul>${items.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul></div>`
  );
}

// ---------- Accueil : phrase forte, aperçu des formules, canaux de contact ----------

function buildCitation(data) {
  if (!data.text) return null;
  return el(
    "section",
    { class: "citation" },
    `<div class="container"><blockquote>${titreHtml(data.text)}</blockquote>${data.signature ? `<p class="citation-signature">${escapeHtml(data.signature)}</p>` : ""}</div>`
  );
}

// Les formules en un coup d'œil : lues dans la page tarifs (noms et prix), donc
// toujours à jour quand les tarifs changent.
async function buildApercuFormules(data, basePath) {
  let colonnes = [];
  try {
    // Décembre 2026 : un projet par ligne (Mariage, Séance photo…), avec son prix de départ.
    const tarifs = await chargerTarifs(basePath);
    colonnes = [["particuliers", "Particuliers"], ["commerces", "Commerces"]]
      .map(([univers, nom]) => ({
        univers,
        nom,
        plans: (tarifs.projets || []).filter((p) => p.univers === univers).map((p) => ({ title: p.nom, price: prixDepart(p) ? "dès " + prixDepart(p) : "" })),
      }))
      .filter((c) => c.plans.length);
  } catch (e) {
    console.error(e);
  }
  if (!colonnes.length) return null;
  const prix = (p) => {
    const v = String(p.price || "").trim();
    if (/^devis$/i.test(v)) return /devis/i.test(p.title) ? "" : `<span class="apercu-prix"><small>sur devis</small></span>`;
    return `<span class="apercu-prix">${escapeHtml(v)}${p.price_suffix ? `<small>${escapeHtml(p.price_suffix)}</small>` : ""}</span>`;
  };
  return el(
    "section",
    { class: "apercu" },
    `
    <div class="container">
      <div class="apercu-entete">
        ${data.eyebrow ? `<span class="eyebrow">${escapeHtml(data.eyebrow)}</span>` : ""}
        <h2>${titreHtml(data.title)}</h2>
      </div>
      <div class="apercu-grille">
        ${colonnes
          .map(
            (c) => `
        <div class="apercu-col">
          <h3>${escapeHtml(c.nom)}</h3>
          <ul>${c.plans.map((p) => `<li><span class="apercu-nom">${escapeHtml(p.title)}</span>${prix(p)}</li>`).join("")}</ul>
          <a href="${resolveHref(`services.html?pour=${c.univers}`, basePath)}" class="btn btn-fantome">${escapeHtml(data.button_label || "Voir le détail")}</a>
        </div>`
          )
          .join("")}
      </div>
    </div>
  `
  );
}

const ICONES_CANAUX = {
  whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 8.5c.3 2.6 2.9 5.2 5.5 5.5l1.4-1.3-2-1-.9.7c-.9-.4-1.7-1.2-2.1-2.1l.7-.9-1-2z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6"/></svg>',
  email: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6.5L20.5 7"/></svg>',
};

async function buildContactCanaux(data, basePath) {
  let contact = {};
  try {
    contact = await fetchJson(basePath, "content/contact.json");
  } catch (e) {
    console.error(e);
  }
  const canaux = [];
  const wa = lienWhatsapp(contact);
  if (wa) canaux.push({ icone: "whatsapp", nom: "WhatsApp", detail: "Un message direct", href: wa, externe: true });
  if (contact.instagram_url) canaux.push({ icone: "instagram", nom: "Instagram", detail: contact.instagram_handle || "Écrire en message privé", href: contact.instagram_url, externe: true });
  if (contact.email) canaux.push({ icone: "email", nom: "Email", detail: contact.email, href: `mailto:${contact.email}` });
  return el(
    "section",
    { class: "canaux" },
    `
    <div class="container">
      <div class="canaux-entete">
        ${data.eyebrow ? `<span class="eyebrow">${escapeHtml(data.eyebrow)}</span>` : ""}
        <h2>${titreHtml(data.title)}</h2>
        ${data.text ? `<p>${escapeHtml(data.text)}</p>` : ""}
      </div>
      <div class="canaux-grille">
        ${canaux
          .map(
            (c) => `<a class="canal" href="${escapeHtml(c.href)}"${c.externe ? ' target="_blank" rel="noopener"' : ""}>${ICONES_CANAUX[c.icone]}<strong>${c.nom}</strong><span>${escapeHtml(c.detail)}</span></a>`
          )
          .join("")}
      </div>
      <p class="canaux-bas">Ou par le <a href="${resolveHref("contact.html", basePath)}">formulaire de contact</a>${contact.zone ? ` · ${escapeHtml(contact.zone)}` : ""}</p>
    </div>
  `
  );
}

// Photos qui servent de liens vers les pages du site, avec une courte invitation écrite à la main.
function buildLiensPhotos(data, basePath) {
  const tuiles = (data.items || []).filter((i) => i && i.title && i.href && i.image);
  if (!tuiles.length) return null;
  const section = el("div", { class: "liens-photos-bloc" });
  if (data.invitation) section.appendChild(el("section", { class: "invitation" }, `<div class="container"><p>${escapeHtml(data.invitation)}</p></div>`));
  section.appendChild(
    el(
      "section",
      { class: "liens-photos" },
      `<nav class="liens-photos-grille" aria-label="Explorer le site">
        ${tuiles
          .map(
            (t, n) => `
        <a class="tuile" href="${resolveHref(t.href, basePath)}">
          ${imageHtml(t, basePath, "(max-width: 860px) 100vw, 55vw")}
          <span class="tuile-texte">
            <span class="tuile-num">0${n + 1}</span>
            <span class="tuile-titre">${escapeHtml(t.title)}</span>
            ${t.text ? `<span class="tuile-sous">${escapeHtml(t.text)}</span>` : ""}
          </span>
        </a>`
          )
          .join("")}
      </nav>`
    )
  );
  // Visiteur qui n'a pas encore choisi (particulier / professionnel) : on lui demande
  // avant d'ouvrir la page, une seule fois.
  section.querySelectorAll(".tuile").forEach((tuile) => {
    tuile.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (!window.Univers || window.Univers.aChoisi() || typeof window.ouvrirChoixUnivers !== "function") return;
      // seules les pages qui changent selon l'univers posent la question
      if (!/^(a-propos|moi|travail|services|contact|tarifs-[a-z-]+)\.html/.test((tuile.getAttribute("href") || "").replace(/^.*\//, ""))) return;
      e.preventDefault();
      window.ouvrirChoixUnivers(tuile.getAttribute("href"), { titre: data.choix_titre, intro: data.choix_intro });
    });
  });
  return section;
}

// Plan du site : des liens en lignes numérotées, sans contenu, pour orienter le visiteur.
function buildLiensSite(data, basePath) {
  const liens = (data.items || []).filter((i) => i && i.title && i.href);
  if (!liens.length) return null;
  return el(
    "section",
    { class: "liens-site" },
    `
    <div class="container">
      <div class="liens-entete">
        ${data.eyebrow ? `<span class="eyebrow">${escapeHtml(data.eyebrow)}</span>` : ""}
        <h2>${titreHtml(data.title)}</h2>
      </div>
      <nav class="liens-liste" aria-label="${escapeHtml(data.title || "Plan du site")}">
        ${liens
          .map(
            (l, n) => `
        <a class="lien-ligne" href="${resolveHref(l.href, basePath)}">
          <span class="lien-num">0${n + 1}</span>
          <span class="lien-titre">${escapeHtml(l.title)}</span>
          <span class="lien-texte">${escapeHtml(l.text || "")}</span>
          <span class="lien-fleche" aria-hidden="true"></span>
        </a>`
          )
          .join("")}
      </nav>
    </div>
  `
  );
}

// Conseils en colonnes numérotées (contenu utile qui n'est pas ailleurs sur le site).
function buildConseils(data) {
  const colonnes = (data.colonnes || []).filter((c) => c && (c.items || []).some((i) => i && i.titre));
  if (!colonnes.length) return null;
  return el(
    "section",
    { class: "conseils" },
    `
    <div class="container">
      <div class="conseils-entete">
        ${data.eyebrow ? `<span class="eyebrow">${escapeHtml(data.eyebrow)}</span>` : ""}
        <h2>${titreHtml(data.title)}</h2>
      </div>
      <div class="conseils-grille">
        ${colonnes
          .map(
            (c) => `
        <div class="conseils-col">
          <h3>${escapeHtml(c.titre)}</h3>
          <ol>${(c.items || [])
            .filter((i) => i && i.titre)
            .map((i, n) => `<li><span class="conseils-num">0${n + 1}</span><div><strong>${escapeHtml(i.titre)}</strong><p>${escapeHtml(i.texte || "")}</p></div></li>`)
            .join("")}</ol>
        </div>`
          )
          .join("")}
      </div>
    </div>
  `
  );
}

// Texte + deux photos qui se chevauchent, façon magazine.
function buildTexteDuo(data, basePath) {
  const photos = photosRemplies(data.photos).slice(0, 2);
  const maquette = data.visuel === "site" || data.visuel === "pack";
  const gauche = data.image_side === "gauche";
  return el(
    "section",
    { class: `texte-duo${gauche ? " photos-a-gauche" : ""}` },
    `
    <div class="container texte-duo-grille">
      <div class="texte-duo-texte">
        ${data.eyebrow ? `<span class="eyebrow">${escapeHtml(data.eyebrow)}</span>` : ""}
        <h2>${titreHtml(data.title)}</h2>
        ${data.text ? `<p class="lead">${escapeHtml(data.text)}</p>` : ""}
        ${data.text_suite ? `<p class="texte-duo-suite">${escapeHtml(data.text_suite)}</p>` : ""}
        ${data.button_label ? `<a href="${resolveHref(data.button_href, basePath)}" class="btn-secondary">${escapeHtml(data.button_label)}</a>` : ""}
      </div>
      ${
        maquette
          ? `<div class="texte-duo-maquette">${maquetteHtml(data.visuel, data.maquette, basePath)}</div>`
          : photos.length
          ? `<div class="texte-duo-photos nb-${photos.length}">
        ${photos.map((p, i) => `<div class="duo-photo duo-photo-${i + 1}">${imageHtml(p, basePath, i === 0 ? "(max-width: 860px) 75vw, 420px" : "(max-width: 860px) 55vw, 300px")}</div>`).join("")}
      </div>`
          : ""
      }
    </div>
  `
  );
}

// Une grande photo sur toute la largeur, pour respirer entre deux textes.
function buildPhotoPleine(data, basePath) {
  if (!data.image) return null;
  // Une seule grande photo est visible à la fois (une par univers) : c'est elle
  // que la photo choisie sur l'accueil vient ouvrir (transition « ouverture »).
  // Bouton facultatif posé sur la photo (en verre dépoli) : par exemple vers les tarifs.
  const bouton = data.button_label
    ? `<div class="photo-pleine-bas container"><a href="${resolveHref(data.button_href, basePath)}" class="btn btn-verre">${escapeHtml(data.button_label)}</a></div>`
    : "";
  const section = el("section", { class: `photo-pleine photo-univers${bouton ? " avec-bouton" : ""}` }, imageHtml(data, basePath, TAILLES_PLEINE_LARGEUR) + bouton);
  profondeur(section);
  return section;
}

// Effet de profondeur : la grande photo défile un peu moins vite que la
// page. On déplace l'image avec la propriété `translate`, distincte du
// `transform` qui porte le zoom du cadrage. Désactivé avec « réduire les
// animations ».
const PHOTOS_PROFONDEUR = new Set();
let profondeurPrevue = false;

function majProfondeur() {
  profondeurPrevue = false;
  const h = window.innerHeight;
  PHOTOS_PROFONDEUR.forEach((section) => {
    if (!section.isConnected) return PHOTOS_PROFONDEUR.delete(section);
    const r = section.getBoundingClientRect();
    if (r.bottom < 0 || r.top > h) return;
    // -1 quand la photo entre en bas de l'écran, 1 quand elle sort en haut
    const avance = Math.max(-1, Math.min(1, (h / 2 - (r.top + r.height / 2)) / (h / 2 + r.height / 2)));
    section.firstElementChild.style.translate = `0 ${(avance * r.height * 0.08).toFixed(1)}px`;
  });
}

function profondeur(section) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  section.classList.add("avec-profondeur");
  if (!PHOTOS_PROFONDEUR.size) {
    const demander = () => {
      if (!profondeurPrevue) {
        profondeurPrevue = true;
        requestAnimationFrame(majProfondeur);
      }
    };
    window.addEventListener("scroll", demander, { passive: true });
    window.addEventListener("resize", demander);
  }
  PHOTOS_PROFONDEUR.add(section);
  requestAnimationFrame(majProfondeur);
}

// Bande de photos qui défile lentement toute seule, et qu'on peut aussi
// faire défiler soi-même (doigt, souris, molette, pavé tactile) : le
// défilement automatique s'arrête pendant ce temps et reprend après. Les
// photos sont répétées une fois pour boucler sans à-coup. Avec le réglage
// « réduire les animations », elle ne défile qu'à la main.
function buildBandePhotos(data, basePath) {
  const photos = photosRemplies(data.photos);
  if (!photos.length) return null;
  const serie = (cachee) =>
    photos
      .map((p) => `<div class="bande-photo"${cachee ? ' aria-hidden="true"' : ""}>${imageHtml(p, basePath, "(max-width: 860px) 60vw, 420px", cachee ? ' alt=""' : "")}</div>`)
      .join("");
  const section = el("section", { class: "bande-photos" }, `<div class="bande-zone"><div class="bande-piste">${serie(false)}${serie(true)}</div></div>`);
  animerBande(section.querySelector(".bande-zone"));
  return section;
}

const VITESSE_BANDE = 35; // pixels par seconde
const REPRISE_BANDE = 2500; // ms sans interaction avant de repartir

function animerBande(zone) {
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pause = 0; // horodatage jusqu'auquel le défilement automatique attend
  let survol = false;
  let visible = false;
  let precedent = null;
  let attendu = null; // position posée par l'animation (pour reconnaître la main du visiteur)
  const moitie = () => zone.scrollWidth / 2;
  const boucler = () => {
    const m = moitie();
    if (m <= 0) return;
    if (zone.scrollLeft >= m) zone.scrollLeft -= m;
    else if (zone.scrollLeft <= 0) zone.scrollLeft += m;
  };
  const interaction = () => (pause = performance.now() + REPRISE_BANDE);

  zone.addEventListener("scroll", () => {
    // Un défilement qui ne vient pas de l'animation : c'est le visiteur.
    if (attendu === null || Math.abs(zone.scrollLeft - attendu) > 2) {
      interaction();
      attendu = null;
    }
    boucler();
  });
  zone.addEventListener("wheel", interaction, { passive: true });
  zone.addEventListener("touchstart", interaction, { passive: true });
  zone.addEventListener("mouseenter", () => (survol = true));
  zone.addEventListener("mouseleave", () => (survol = false));

  // Glisser à la souris (au doigt, le défilement natif suffit).
  let glisse = null;
  zone.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    glisse = { x: e.clientX, debut: zone.scrollLeft, bouge: false };
    zone.setPointerCapture(e.pointerId);
  });
  zone.addEventListener("pointermove", (e) => {
    if (!glisse) return;
    const dx = e.clientX - glisse.x;
    if (Math.abs(dx) > 3) glisse.bouge = true;
    zone.scrollLeft = glisse.debut - dx;
    interaction();
  });
  const finGlisse = () => {
    if (glisse && glisse.bouge) zone.classList.add("vient-de-glisser");
    glisse = null;
    setTimeout(() => zone.classList.remove("vient-de-glisser"), 50);
  };
  zone.addEventListener("pointerup", finGlisse);
  zone.addEventListener("pointercancel", finGlisse);
  zone.addEventListener("click", (e) => {
    if (zone.classList.contains("vient-de-glisser")) e.preventDefault();
  });
  zone.addEventListener("dragstart", (e) => e.preventDefault());

  if (reduit) return;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entrees) => entrees.forEach((en) => (visible = en.isIntersecting))).observe(zone);
  } else {
    visible = true;
  }
  // Position exacte gardée à part : scrollLeft est arrondi au pixel par
  // certains navigateurs, ce qui figerait un défilement aussi lent.
  let position = 0;
  const pas = (t) => {
    if (!zone.isConnected) return; // page quittée
    if (precedent !== null && visible && !survol && !glisse && t > pause) {
      if (attendu === null) position = zone.scrollLeft; // reprise après le visiteur
      position += (VITESSE_BANDE * Math.min(64, t - precedent)) / 1000;
      zone.scrollLeft = position;
      boucler();
      if (Math.abs(zone.scrollLeft - position) > 2) position = zone.scrollLeft; // a bouclé
      attendu = zone.scrollLeft;
    }
    precedent = t;
    requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}

// « Tout mon travail est sur Instagram » : quelques photos, toutes reliées au
// compte Instagram (adresse prise dans les coordonnées).
async function buildInstagram(data, basePath) {
  let contact = {};
  try {
    contact = await fetchJson(basePath, "content/contact.json");
  } catch (e) {
    console.error(e);
  }
  const lien = contact.instagram_url || "#";
  const photos = photosRemplies(data.photos).slice(0, 6);
  return el(
    "section",
    { class: "instagram" },
    `
    <div class="container">
      <div class="instagram-entete">
        <div>
          ${data.eyebrow ? `<span class="eyebrow">${escapeHtml(data.eyebrow)}</span>` : ""}
          <h2>${titreHtml(data.title)}</h2>
          ${data.text ? `<p>${escapeHtml(data.text)}</p>` : ""}
        </div>
        <a href="${escapeHtml(lien)}" class="btn btn-primary" target="_blank" rel="noopener">${escapeHtml(data.button_label || "Voir mon Instagram")}</a>
      </div>
      ${
        photos.length
          ? `<div class="instagram-grille">
        ${photos.map((p) => `<a href="${escapeHtml(lien)}" class="instagram-case" target="_blank" rel="noopener" tabindex="-1">${imageHtml(p, basePath, "(max-width: 860px) 33vw, 190px")}</a>`).join("")}
      </div>`
          : ""
      }
      ${contact.instagram_handle ? `<p class="instagram-compte"><a href="${escapeHtml(lien)}" target="_blank" rel="noopener">${escapeHtml(contact.instagram_handle)}</a></p>` : ""}
    </div>
  `
  );
}

// « Comment ça se passe » : chaque étape a son visuel, qui raconte l'étape
// sans légende :
// - "message" : la prise de contact (une demande, la réponse) ;
// - "planning" : l'organisation (la date, l'appel, la liste préparée) ;
// - "photo" : une photo, celle du jour J ;
// - "galerie" : la galerie privée, en mosaïque comme la vraie.
// Les visuels s'animent doucement quand l'étape arrive à l'écran.

const ICONES_ETAPES = {
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" class="plein"/></svg>',
  email: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5 12 13l8.5-6.5"/></svg>',
  telephone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h2.6l1.4 4-2 1.3a11 11 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/></svg>',
  coche: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  coeur: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
};

function visuelEtape(e, basePath) {
  switch (e.visuel) {
    case "message":
      return `
        <div class="etape-visuel visuel-message">
          <div class="vm-canaux">${ICONES_ETAPES.instagram}${ICONES_ETAPES.email}</div>
          ${e.message_client ? `<p class="vm-bulle vm-client">${escapeHtml(e.message_client)}</p>` : ""}
          ${e.message_reponse ? `<p class="vm-bulle vm-reponse">${escapeHtml(e.message_reponse)}</p>` : ""}
        </div>`;
    case "planning":
      return `
        <div class="etape-visuel visuel-planning">
          <div class="vp-carte">
            <div class="vp-tete">
              <span class="vp-date"><span>${escapeHtml(e.date_mois || "")}</span><b>${escapeHtml(e.date_jour || "")}</b></span>
              <span class="vp-appel">${ICONES_ETAPES.telephone}${escapeHtml(e.appel || "")}</span>
            </div>
            <ul class="vp-liste">
              ${(e.checklist || []).filter(Boolean).map((c) => `<li>${ICONES_ETAPES.coche}<span>${escapeHtml(c)}</span></li>`).join("")}
            </ul>
          </div>
        </div>`;
    case "galerie": {
      const photos = photosRemplies(e.photos).slice(0, 6);
      return `
        <div class="etape-visuel visuel-galerie">
          <div class="vg-barre"><span>${escapeHtml(e.galerie_titre || "Votre galerie")}</span><span class="vg-bouton">Tout télécharger</span></div>
          <div class="vg-grille nb-${photos.length}">
            ${photos.map((p, i) => `<span class="vg-case">${imageHtml(p, basePath, "120px")}${i === 1 || i === 4 ? `<span class="vg-coeur">${ICONES_ETAPES.coeur}</span>` : ""}</span>`).join("")}
          </div>
        </div>`;
    }
    default:
      return e.image ? `<div class="etape-photo">${imageHtml(e, basePath, "(max-width: 860px) 75vw, 280px")}</div>` : "";
  }
}

function buildEtapes(data, basePath) {
  const etapes = (data.steps || []).filter((e) => e.title || e.text);
  const section = el(
    "section",
    { class: "etapes" },
    `
    <div class="container">
      <div class="etapes-entete">
        ${data.eyebrow ? `<span class="eyebrow">${escapeHtml(data.eyebrow)}</span>` : ""}
        <h2>${titreHtml(data.title)}</h2>
        ${data.text ? `<p class="lead">${escapeHtml(data.text)}</p>` : ""}
      </div>
      <ol class="etapes-liste">
        ${etapes
          .map(
            (e, i) => `
        <li class="etape">
          ${visuelEtape(e, basePath)}
          <span class="etape-num">${String(i + 1).padStart(2, "0")}</span>
          <h3>${escapeHtml(e.title)}</h3>
          <p>${escapeHtml(e.text)}</p>
        </li>`
          )
          .join("")}
      </ol>
    </div>
  `
  );
  // Les animations démarrent quand l'étape devient visible.
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entrees) =>
        entrees.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.classList.add("est-anime");
          obs.unobserve(en.target);
        }),
      { threshold: 0.35 }
    );
    section.querySelectorAll(".etape-visuel").forEach((v) => obs.observe(v));
  } else {
    section.querySelectorAll(".etape-visuel").forEach((v) => v.classList.add("est-anime"));
  }
  return section;
}

// ---------- Tarifs (décembre 2026, refaits le 21 décembre 2026) ----------
//
// Tous les prix sont dans content/tarifs.json (modifiable dans l'admin, page « Tarifs »).
// « tarifs_projets » : la page Tarifs (services.html) = un choix par type de projet,
// selon l'univers (Particulier / Commerce). « tarifs_projet » : la page d'un projet
// (tarifs-mariage.html…) racontée de haut en bas : grande photo, ce que vous recevez,
// les formules à prix (+ bandeau « Besoin de plus ? » pour une formule sur devis), quelques
// images, exemples, ce qui fait varier le prix, étapes, questionnaire (offre sur devis :
// « devis_seulement », le site web), options, questions, appel final, mention TVA.

function chargerTarifs(basePath) {
  return fetchJson(basePath, "content/tarifs.json");
}

const TP_COCHE = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TP_FLECHE = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4 10h11M11 5.5l4.5 4.5-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';


const tpLien = (page, u, basePath) => resolveHref(page + ".html", basePath) + "?pour=" + encodeURIComponent(u);
const tpLienTarifs = (u, basePath) => resolveHref("services.html", basePath) + "?pour=" + u;
let tpContactInfos = null;
const tpInfos = (basePath) => tpContactInfos || (tpContactInfos = fetchJson(basePath, "content/contact.json").catch(() => ({})));

function prixDepart(projet) {
  if (projet.devis_seulement) return "";
  const prix = (projet.formules || []).filter((f) => !tpEstDevis(f)).map((f) => parseInt(String(f.prix || "").replace(/[^\d]/g, ""), 10)).filter((n) => n > 0);
  return prix.length ? Math.min(...prix) + " €" : "";
}

const tpEstDevis = (f) => f.devis || /devis/i.test(String(f.prix || ""));
const tpPrixDe = (p) => {
  const n = (p.formules || []).filter((f) => !tpEstDevis(f)).map((f) => parseInt(String(f.prix || "").replace(/[^\d]/g, ""), 10)).filter((x) => x > 0);
  return n.length ? "dès " + Math.min(...n) + " €" : "Sur devis";
};
const tpImg = (src, basePath, sizes, extra = "") =>
  `<img src="${resolveSrc(src, basePath)}"${attributsTaillesHtml(src, basePath, sizes)} alt="" loading="lazy" decoding="async"${extra} />`;

function tpEtapesHtml(p) {
  if (!(p.etapes || []).length) return "";
  return `<section class="tl-etapes" aria-labelledby="tl-et-t">
    <div class="container">
      <p class="tp-eyebrow">Comment ça se passe</p>
      <h2 id="tl-et-t">Simple, du premier message <em>aux photos</em></h2>
      <ol>${p.etapes.map((e, i) => `<li><span class="tl-num">${String(i + 1).padStart(2, "0")}</span><h3>${escapeHtml(e.titre)}</h3><p>${escapeHtml(e.texte)}</p></li>`).join("")}</ol>
    </div></section>`;
}

function tpAppelHtml(p, basePath, c, image) {
  const u = p ? p.univers : universCourant() || "particuliers";
  const titre = p && p.devis_seulement ? "Voyons ce que votre site <em>pourrait être</em>" : "Parlons de <em>votre projet</em>";
  const bouton = p && p.devis_seulement ? "Demander ma maquette offerte" : "Me contacter";
  const formule = p ? `&formule=${encodeURIComponent(p.devis_seulement ? "Site web (devis)" : p.nom)}` : "";
  return `<section class="tl-appel">
    ${tpImg(image, basePath, "100vw", ' aria-hidden="true"')}
    <div class="tl-appel-voile"></div>
    <div class="container tl-appel-texte">
      <h2>${titre}</h2>
      <p>Dites-moi en quelques mots ce que vous imaginez. Je vous réponds personnellement${c.response_delay ? ", " + escapeHtml(String(c.response_delay).toLowerCase()) : ""}.</p>
      <div class="tl-boutons">
        <a class="btn tl-btn-clair" href="${resolveHref("contact.html", basePath)}?pour=${u}${formule}">${bouton}</a>
        ${c.whatsapp_url ? `<a class="btn tl-btn-contour" href="${escapeHtml(c.whatsapp_url)}" target="_blank" rel="noopener">Écrire sur WhatsApp</a>` : ""}
      </div>
    </div></section>`;
}

async function buildTarifsProjets(data, basePath) {
  const [tarifs, c] = await Promise.all([chargerTarifs(basePath), tpInfos(basePath)]);
  const u = universCourant() || "particuliers";
  const projets = (tarifs.projets || []).filter((p) => p.univers === u);
  const bascule = ["particuliers", "commerces"]
    .map((id) => `<button type="button" data-tp-univers="${id}" aria-pressed="${id === u}">${id === "commerces" ? "Commerce" : "Particulier"}</button>`)
    .join("");
  const chapo = u === "commerces"
    ? "Des photos et un site qui donnent envie de venir chez vous. Les séances ont un prix fixe ; un site, lui, se construit sur mesure."
    : "Mariage, séance ou événement : choisissez votre projet, toutes les formules et leurs prix sont détaillés.";
  const noeud = el("div", { class: "tarifs-page tl" }, `
    <section class="tp-tete container">
      <p class="tp-eyebrow">${escapeHtml(data.eyebrow || "Tarifs")}</p>
      <h1>${titreHtml(data.title || "Mes *tarifs*")}</h1>
      <p class="tp-chapo">${escapeHtml(chapo)}</p>
      <div class="tp-bascule" role="group" aria-label="Vous êtes">${bascule}</div>
    </section>
    <section class="container tp-projets-grille tp-n${projets.length}" aria-label="Vos projets">
      ${projets.map((p) => `
      <a class="tp-tuile" href="${escapeHtml(tpLien(p.page, p.univers, basePath))}">
        <img src="${resolveSrc(p.image, basePath)}"${attributsTaillesHtml(p.image, basePath, "(max-width: 860px) 100vw, 33vw")} alt="${escapeHtml(p.alt || "")}" loading="lazy" decoding="async" style="object-position:${escapeHtml(p.position || "50% 50%")}" />
        <span class="tp-tuile-voile"></span>
        <span class="tp-tuile-texte">
          <span class="tp-tuile-nom">${escapeHtml(p.nom)}</span>
          <span class="tp-tuile-pourqui">${escapeHtml(p.pourqui || "")}</span>
          <span class="tp-tuile-prix">${escapeHtml(p.devis_seulement ? "Maquette offerte" : tpPrixDe(p))}</span>
          <span class="tp-tuile-lien">${p.devis_seulement ? "Découvrir" : "Voir les formules"} ${TP_FLECHE}</span>
        </span>
      </a>`).join("")}
    </section>
    <section class="container tl-inclus-bande">
      ${(tarifs.inclus || []).map((x) => `<span>${TP_COCHE}${escapeHtml(x)}</span>`).join("")}
    </section>
    ${tpAppelHtml(null, basePath, c, u === "commerces" ? "images/commerces/salon-vue-ensemble.jpg" : "images/mariages/sortie-confettis.jpg")}`);
  noeud.querySelectorAll("[data-tp-univers]").forEach((b) =>
    b.addEventListener("click", () => {
      const barre = document.querySelector(`#univers-barre [data-univers="${b.dataset.tpUnivers}"]`);
      if (barre) barre.click();
      else if (window.Univers) window.Univers.definir(b.dataset.tpUnivers);
    })
  );
  return noeud;
}

async function buildTarifsProjet(data, basePath) {
  const [tarifs, c] = await Promise.all([chargerTarifs(basePath), tpInfos(basePath)]);
  const projets = tarifs.projets || [];
  const p = projets.find((x) => x.id === data.projet) || projets[0];
  if (!p) return null;
  // La page d'un projet appartient à un univers : on l'affiche dans le bon. Si le visiteur
  // change d'univers depuis la barre, on le ramène à la page Tarifs de l'autre univers.
  if (window.Univers && universCourant() !== p.univers) {
    if (window.__tarifsProjetAffiche === p.id && typeof window.naviguerVers === "function") {
      setTimeout(() => window.naviguerVers(resolveHref("services.html", basePath)), 0);
    } else {
      window.Univers.definir(p.univers);
      document.querySelectorAll("#univers-barre [data-univers]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.univers === p.univers)));
    }
  }
  window.__tarifsProjetAffiche = p.id;
  const contact = (titre) => `${resolveHref("contact.html", basePath)}?formule=${encodeURIComponent(titre)}&pour=${p.univers}`;
  const options = [...(p.options || []).filter((o) => o && o.nom), tarifs.deplacement].filter(Boolean);
  const faq = ((tarifs.faq || {})[p.univers] || []).filter((q) => q && q.question);
  const autres = projets.filter((x) => x.univers === p.univers && x !== p);
  const inclus = (tarifs.inclus || []).filter(Boolean);
  const galerie = (p.galerie || []).filter(Boolean);
  const tout = p.formules || [];
  const formules = tout.filter((f) => !tpEstDevis(f));
  const surMesure = tout.find(tpEstDevis);
  const sansQuestionnaire = false;
  const cible = p.devis_seulement ? "#recevez" : "#formules";
  const carte = (f) => {
    const devis = tpEstDevis(f);
    return `
      <article class="tp-carte${f.phare ? " est-phare" : ""}${devis ? " est-devis" : ""}">
        ${f.phare ? `<p class="tp-badge">${p.devis_seulement ? "Le plus demandé" : "Le plus choisi"}</p>` : ""}
        <h3>${escapeHtml(f.nom)}</h3>
        ${f.duree ? `<p class="tp-duree">${escapeHtml(f.duree)}</p>` : ""}
        <p class="tp-prix">${devis ? `<strong class="tl-devis">Sur devis</strong><small>gratuit, sous 48 h</small>` : `<strong>${escapeHtml(f.prix)}</strong>${f.detail_prix ? `<small>${escapeHtml(f.detail_prix)}</small>` : ""}`}</p>
        <ul>${(f.inclus || []).filter(Boolean).map((x) => `<li>${TP_COCHE}<span>${escapeHtml(x)}</span></li>`).join("")}</ul>
        <a class="btn ${f.phare ? "btn-primary" : "btn-contour"}" href="${escapeHtml(contact(f.nom))}">${devis ? (p.devis_seulement ? "Demander ma maquette" : "Demander un devis") : "Réserver"}</a>
      </article>`;
  };
  const noeud = el("div", { class: "tarifs-page tl" }, `
    <section class="tl-hero">
      <img src="${resolveSrc(p.hero || p.image, basePath)}"${attributsTaillesHtml(p.hero || p.image, basePath, "100vw")} alt="${escapeHtml(p.hero ? "" : p.alt || "")}" fetchpriority="high" decoding="async" style="object-position:${escapeHtml(p.hero ? "50% 50%" : p.position || "50% 50%")}" />
      <div class="tl-hero-voile"></div>
      <a class="tl-retour" href="${tpLienTarifs(p.univers, basePath)}">← Tous les tarifs</a>
      <div class="container tl-hero-texte">
        <p class="tp-eyebrow">Tarifs · ${p.univers === "commerces" ? "Commerce" : "Particulier"}</p>
        <h1>${escapeHtml(p.nom)}</h1>
        ${p.promesse ? `<p class="tl-promesse">${escapeHtml(p.promesse)}</p>` : ""}
        <div class="tl-boutons">
          <a class="btn tl-btn-clair tl-ancre" href="${cible}">${p.devis_seulement ? "Découvrir" : "Voir les formules"}</a>
          <a class="btn tl-btn-contour${p.devis_seulement && !sansQuestionnaire ? " tl-ancre" : ""}" href="${p.devis_seulement && !sansQuestionnaire ? "#devis" : escapeHtml(contact(p.devis_seulement ? "Site web (devis)" : p.nom))}">${p.devis_seulement ? "Ma maquette offerte" : "Me contacter"}</a>
        </div>
      </div>
    </section>

    ${(p.recevez || []).length ? `<section class="container tl-recevez" id="recevez" aria-labelledby="tl-r-t">
      <div class="tl-titre-section">
        <p class="tp-eyebrow">${p.devis_seulement ? "Votre site" : "Ce que vous recevez"}</p>
        <h2 id="tl-r-t">${p.devis_seulement ? "Tout ce qu'il faut <em>pour être trouvé</em>" : "Bien plus que <em>des photos</em>"}</h2>
      </div>
      <ul>${p.recevez.map((r, i) => `<li><span class="tl-num">${String(i + 1).padStart(2, "0")}</span><h3>${escapeHtml(r.titre)}</h3><p>${escapeHtml(r.texte)}</p></li>`).join("")}</ul>
    </section>` : ""}

    ${formules.length ? `<section class="container tp-formules" id="formules" aria-labelledby="tl-f-t">
      <div class="tl-titre-section">
        <p class="tp-eyebrow">Les formules</p>
        <h2 id="tl-f-t">Choisissez <em>votre formule</em></h2>
      </div>
      <div class="tp-grille tp-n${formules.length}">${formules.map(carte).join("")}</div>
      ${inclus.length ? `<p class="tp-inclus">Toujours inclus : ${inclus.map((x) => `<span>${escapeHtml(x)}</span>`).join("")}</p>` : ""}
      ${surMesure ? `<a class="tl-sur-mesure" href="${escapeHtml(contact(surMesure.nom))}">
        <span><b>Besoin de plus ?</b> ${escapeHtml((surMesure.inclus || [])[0] || surMesure.duree || "")}, ${escapeHtml(String((surMesure.inclus || [])[1] || "").toLowerCase())}.</span>
        <span class="tl-sur-mesure-lien">Demander un devis ${TP_FLECHE}</span></a>` : ""}
    </section>` : ""}

    ${galerie.length ? `<section class="container tl-galerie tl-g${galerie.length}" aria-label="Quelques images">
      ${galerie.map((g) => `<figure>${tpImg(g, basePath, "(max-width: 860px) 50vw, 25vw")}</figure>`).join("")}
      <a class="tl-galerie-lien" href="${resolveHref("travail.html", basePath)}?pour=${p.univers}">${p.devis_seulement ? "Voir mes photos de commerces" : "Voir plus de photos"} ${TP_FLECHE}</a>
    </section>` : ""}

    ${(p.exemples || []).length ? `<section class="container tl-exemples" aria-labelledby="tl-ex-t">
      <div class="tl-titre-section">
        <p class="tp-eyebrow">Des exemples</p>
        <h2 id="tl-ex-t">Chaque commerce, <em>son site</em></h2>
        <p class="tp-chapo">Quelques exemples de ce qu'on peut faire. Le vôtre sera pensé pour votre activité.</p>
      </div>
      <div class="tl-ex-grille">${p.exemples.map((x) => `<article><h3>${escapeHtml(x.titre)}</h3><p>${escapeHtml(x.texte)}</p><ul>${(x.points || []).map((y) => `<li>${TP_COCHE}<span>${escapeHtml(y)}</span></li>`).join("")}</ul></article>`).join("")}</div>
    </section>` : ""}

    ${(p.facteurs || []).length ? `<section class="container tl-facteurs" aria-labelledby="tl-fa-t">
      <div><p class="tp-eyebrow">Votre devis</p><h2 id="tl-fa-t">Ce qui fait <em>varier le prix</em></h2>
      <p class="tp-chapo">Je ne vous vends que ce qui vous sert. Le prix est fixé avec vous, avant de commencer.</p></div>
      <ul>${p.facteurs.map((x) => `<li>${TP_COCHE}<span>${escapeHtml(x)}</span></li>`).join("")}</ul>
    </section>` : ""}

    ${tpEtapesHtml(p)}

    ${p.devis_seulement && !sansQuestionnaire ? `<section class="container tl-devis-form" id="devis" aria-labelledby="tl-q-t">
      <div class="tl-titre-section">
        <p class="tp-eyebrow">Votre maquette offerte</p>
        <h2 id="tl-q-t">Trois questions, <em>et c'est parti</em></h2>
        <p class="tp-chapo">Répondez en quelques clics : je prépare votre maquette et je reviens vers vous sous 48 h.</p>
      </div>
      <form class="tl-q">
        <fieldset><legend><span class="tl-num">01</span> Votre commerce</legend>
          <div class="tl-choix">${["Coiffure, beauté", "Restaurant, café", "Boutique", "Artisan", "Autre"].map((x) => `<label><input type="radio" name="q1" value="${x}" /><span>${x}</span></label>`).join("")}</div></fieldset>
        <fieldset><legend><span class="tl-num">02</span> Vous avez déjà un site ?</legend>
          <div class="tl-choix">${["Non, pas encore", "Oui, à moderniser"].map((x) => `<label><input type="radio" name="q2" value="${x}" /><span>${x}</span></label>`).join("")}</div></fieldset>
        <fieldset><legend><span class="tl-num">03</span> Vous voulez aussi des photos ?</legend>
          <div class="tl-choix">${["Oui, une séance photo", "Non, j'ai mes photos", "Je ne sais pas encore"].map((x) => `<label><input type="radio" name="q3" value="${x}" /><span>${x}</span></label>`).join("")}</div></fieldset>
        <button type="submit" class="btn btn-primary">Recevoir ma maquette offerte</button>
      </form>
    </section>` : ""}

    ${options.length && !p.devis_seulement ? `<section class="container tp-options" aria-labelledby="tp-opt-t">
      <h2 id="tp-opt-t">Options</h2>
      <ul>${options.map((o) => `<li><span>${escapeHtml(o.nom)}</span><b>${escapeHtml(o.prix)}${o.detail ? `<small>${escapeHtml(o.detail)}</small>` : ""}</b></li>`).join("")}</ul>
      ${p.note ? `<p class="tp-note">${escapeHtml(p.note)}</p>` : ""}
    </section>` : ""}

    ${faq.length ? `<section class="container tp-faq" aria-labelledby="tp-faq-t">
      <h2 id="tp-faq-t">Vos questions</h2>
      ${faq.map((q) => `<details><summary>${escapeHtml(q.question)}</summary><p>${escapeHtml(q.answer)}</p></details>`).join("")}
    </section>` : ""}

    ${tpAppelHtml(p, basePath, c, p.appel || galerie[0] || p.image)}

    ${autres.length ? `<section class="container tp-autres" aria-label="Autres tarifs">
      <p class="tp-eyebrow">Voir aussi</p>
      <div>${autres.map((x) => `<a href="${escapeHtml(tpLien(x.page, x.univers, basePath))}"><span>${escapeHtml(x.nom)}</span><small>${escapeHtml(x.devis_seulement ? "Maquette offerte" : tpPrixDe(x))}</small>${TP_FLECHE}</a>`).join("")}</div>
    </section>` : ""}
    ${tarifs.mention_tva ? `<p class="container tl-tva">${escapeHtml(tarifs.mention_tva)}</p>` : ""}`);
  noeud.querySelectorAll("a.tl-ancre").forEach((a) =>
    a.addEventListener("click", (e) => {
      const cibleEl = document.querySelector(a.getAttribute("href"));
      if (!cibleEl) return;
      e.preventDefault();
      cibleEl.scrollIntoView({ behavior: "smooth" });
    })
  );
  const q = noeud.querySelector(".tl-q");
  if (q) q.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(q);
    const message = ["Commerce : " + (f.get("q1") || "?"), "Site actuel : " + (f.get("q2") || "?"), "Photos : " + (f.get("q3") || "?")].join("\n");
    window.location.href = contact("Site web (devis)") + "&message=" + encodeURIComponent(message);
  });
  return noeud;
}

const SECTION_BUILDERS = {
  hero: buildHero,
  texte_image: buildTexteImage,
  texte: buildTexte,
  tarifs: buildTarifs,
  cta: buildCta,
  contact: buildContact,
  texte_juridique: buildTexteJuridique,
  polaroids: buildPolaroids,
  contact_bref: buildContactBref,
  onglets_tarifs: buildOngletsTarifs,
  faq: buildFaq,
  presentation: buildPresentation,
  texte_duo: buildTexteDuo,
  photo_pleine: buildPhotoPleine,
  ouverture: buildOuverture,
  reassurance: buildReassurance,
  citation: buildCitation,
  conseils: buildConseils,
  liens_site: buildLiensSite,
  liens_photos: buildLiensPhotos,
  apercu_formules: buildApercuFormules,
  contact_canaux: buildContactCanaux,
  bande_photos: buildBandePhotos,
  instagram: buildInstagram,
  etapes: buildEtapes,
  tarifs_projets: buildTarifsProjets,
  tarifs_projet: buildTarifsProjet,
};

// Met en évidence toute note du type "[À COMPLÉTER]" ou
// "[À VALIDER : ...]" dans le texte déjà rendu (jamais dans du HTML
// interprété : on ne fait que déplacer des nœuds texte existants vers un
// <mark>, donc aucun risque d'injection même si le contenu vient de
// content/pages/*.json).
function highlightPlaceholders(root) {
  const PATTERN = /\[À [^\]]*\]/g;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let node;
  while ((node = walker.nextNode())) textNodes.push(node);
  textNodes.forEach((textNode) => {
    const text = textNode.nodeValue;
    const matches = text.match(PATTERN);
    if (!matches) return;
    const frag = document.createDocumentFragment();
    let lastIndex = 0;
    text.replace(PATTERN, (match, offset) => {
      if (offset > lastIndex) frag.appendChild(document.createTextNode(text.slice(lastIndex, offset)));
      const mark = document.createElement("mark");
      mark.className = "placeholder-a-completer";
      mark.textContent = match;
      frag.appendChild(mark);
      lastIndex = offset + match.length;
      return match;
    });
    if (lastIndex < text.length) frag.appendChild(document.createTextNode(text.slice(lastIndex)));
    textNode.parentNode.replaceChild(frag, textNode);
  });
}

async function renderSections(container, sections, basePath = "") {
  await chargerTaillesImages(basePath);
  container.innerHTML = "";
  for (const section of sections || []) {
    const builder = SECTION_BUILDERS[section.type];
    if (!builder || !estDeLUnivers(section.tab)) continue;
    try {
      const node = await builder(section.data || {}, basePath);
      if (node) {
        if (section.id) node.id = section.id;
        container.appendChild(node);
      }
    } catch (err) {
      console.error(`Erreur de rendu pour la section "${section.type}"`, err);
    }
  }
  highlightPlaceholders(container);

  if (typeof window.initScrollReveal === "function") window.initScrollReveal();
}

window.renderSections = renderSections;
window.SECTION_BUILDERS = SECTION_BUILDERS;
