// Espace galeries clients — interface d'administration du Worker
// "galerie-api" (R2 + KV). Aucun secret ici : le mot de passe est vérifié
// par le Worker, qui renvoie une session temporaire (24h) stockée dans ce
// navigateur (localStorage), jamais dans le dépôt. Le mot de passe est retenu
// dans ce navigateur pour se reconnecter sans rien demander quand elle expire.

const API_BASE = "https://galerie-api.nicoleveugle.workers.dev";
let galerieVoulue = decodeURIComponent(location.hash.slice(1));
const SESSION_KEY = "galerie-admin-session";
const UPLOAD_CONCURRENCY = 3;
const THUMB_MAX_DIMENSION = 700;
const THUMB_QUALITY = 0.82;

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str == null ? "" : String(str);
  return div.innerHTML;
}

// ---------- Session ----------

function getSession() {
  return localStorage.getItem(SESSION_KEY);
}
function setSession(token) {
  localStorage.setItem(SESSION_KEY, token);
}
function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

// Le mot de passe est retenu dans ce navigateur (même clé que l'administration du
// site) : quand la session expire, on se reconnecte sans rien demander.
const MDP_KEY = "galerie-admin-mdp";

async function loginAvecMotDePasse(password) {
  const res = await fetch(`${API_BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err = new Error(body.error || "Connexion impossible.");
    err.refuse = res.status === 401 || res.status === 403;
    throw err;
  }
  const { token } = await res.json();
  setSession(token);
  try {
    localStorage.setItem(MDP_KEY, password);
  } catch {}
  return token;
}

let reconnexionEnCours = null;
/** Tente de rouvrir la session avec le mot de passe retenu. Renvoie true si c'est réussi. */
function reconnecterSilencieusement() {
  const mdp = localStorage.getItem(MDP_KEY);
  if (!mdp) return Promise.resolve(false);
  if (!reconnexionEnCours) {
    reconnexionEnCours = loginAvecMotDePasse(mdp)
      .then(() => true)
      .catch((e) => {
        // Mot de passe changé : on l'oublie. Simple panne réseau : on le garde.
        if (e.refuse) localStorage.removeItem(MDP_KEY);
        return false;
      })
      .finally(() => {
        reconnexionEnCours = null;
      });
  }
  return reconnexionEnCours;
}

// ---------- Appels API ----------

async function apiFetch(path, options = {}, dejaReessaye = false) {
  const headers = { ...(options.headers || {}) };
  const token = getSession();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 401) {
    if (!dejaReessaye && (await reconnecterSilencieusement())) return apiFetch(path, options, true);
    clearSession();
    showLoginScreen("Session expirée, reconnecte-toi.");
    throw new Error("Session expirée.");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Erreur serveur (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}

// ---------- Statut ----------

// Le même message que l'admin du site, en bas de l'écran (admin/js/cadre.js).
function showStatus(message, type) {
  window.A.dire(message.replace(/ ✓/g, ""), type === "error" ? "erreur" : type === "loading" ? "attente" : "");
}
const statusEl = {
  set hidden(oui) {
    if (oui) document.getElementById("message").classList.remove("vu");
  },
};

// ---------- Écrans ----------

const loginScreen = document.getElementById("login-screen");
const appScreen = document.getElementById("app-screen");
const viewList = document.getElementById("view-list");
const viewDetail = document.getElementById("view-detail");

// La grande feuille se divise en cartes, comme dans l'admin du site.
function diviser(vue) {
  const z = vue.querySelector(".a-vue");
  if (window.F.calme || document.hidden) return;
  z.classList.add("bloc");
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => z.classList.remove("bloc"), 90)));
}

document.getElementById("login-heure").innerHTML = window.F.aujourdhui();
document.getElementById("login-form").addEventListener("submit", (e) => e.preventDefault());

function showLoginScreen(message) {
  loginScreen.hidden = false;
  appScreen.hidden = true;
  const err = document.getElementById("login-error");
  if (message) {
    err.textContent = message;
    err.hidden = false;
  }
}

let menuPose = false;
function showApp() {
  loginScreen.hidden = true;
  appScreen.hidden = false;
  if (menuPose) return;
  menuPose = true;
  window.A.poserMenu({
    base: "../admin/",
    actif: "galeries",
    sortir: () => {
      clearSession();
      try {
        localStorage.removeItem(MDP_KEY);
      } catch {}
      window.location.reload();
    },
  });
  // toucher « Galeries clients » dans le menu ramène à la liste
  document.querySelector('#menu-liste a[data-id="galeries"]').addEventListener("click", (e) => {
    e.preventDefault();
    showListView();
  });
}

const dialogueNouvelle = document.getElementById("dialogue-nouvelle");
document.getElementById("nouvelle-galerie").addEventListener("click", () => dialogueNouvelle.showModal());
document.getElementById("fermer-nouvelle").addEventListener("click", () => dialogueNouvelle.close());
dialogueNouvelle.addEventListener("click", (e) => {
  if (e.target === dialogueNouvelle) dialogueNouvelle.close();
});

function showListView() {
  viewList.hidden = false;
  viewDetail.hidden = true;
  if (location.hash) history.replaceState(null, "", location.pathname);
  scrollTo(0, 0);
  diviser(viewList);
  loadGalleries();
  if (!document.getElementById("new-gallery-password").value) proposerMotDePasseCreation();
}

function showDetailView() {
  viewList.hidden = true;
  viewDetail.hidden = false;
  scrollTo(0, 0);
  diviser(viewDetail);
}

// ---------- Connexion ----------

document.getElementById("login-btn").addEventListener("click", async () => {
  const password = document.getElementById("password-input").value;
  if (!password) return;
  const err = document.getElementById("login-error");
  err.hidden = true;
  try {
    await loginAvecMotDePasse(password);
    showApp();
    showListView();
  } catch (e) {
    err.textContent = e.message;
    err.hidden = false;
  }
});

document.getElementById("back-to-list-btn").addEventListener("click", showListView);

// ---------- Liste des galeries ----------

async function loadGalleries() {
  const list = document.getElementById("galleries-list");
  try {
    showStatus("Chargement…", "loading");
    const { galleries } = await apiFetch("/api/admin/galleries");
    statusEl.hidden = true;
    renderGalleriesList(galleries);
  } catch (e) {
    list.innerHTML = "";
    showStatus(`Erreur : ${e.message}`, "error");
  }
}

function clientLinkFor(token) {
  return `${window.location.origin}/galerie/?g=${token}`;
}

function renderGalleriesList(galleries) {
  const list = document.getElementById("galleries-list");
  const photos = galleries.reduce((t, g) => t + (g.photoCount || 0), 0);
  window.A.badge("galeries", galleries.length ? String(galleries.length) : "");
  document.getElementById("liste-resume").textContent = galleries.length ? `${galleries.length} galerie${galleries.length > 1 ? "s" : ""}, ${photos.toLocaleString("fr-BE")} photo${photos > 1 ? "s" : ""}` : "Une galerie privée par client, un seul lien à partager";
  list.innerHTML = "";
  if (!galleries.length) {
    list.innerHTML = `<p class="a-vide">Aucune galerie pour l'instant. Touche « Nouvelle galerie » pour commencer.</p>`;
    return;
  }
  const grille = document.createElement("div");
  grille.className = "g-tuiles";
  galleries.forEach((g) => {
    const date = new Date(g.createdAt).toLocaleDateString("fr-BE", { day: "numeric", month: "short", year: "numeric" });
    const tuile = document.createElement("article");
    tuile.className = "g-tuile";
    tuile.innerHTML = `
      <button type="button" class="g-couv f-open" aria-label="Ouvrir la galerie ${escapeHtml(g.name).replace(/"/g, "&quot;")}">
        ${window.A.ico("photos")}
        <span><em>${g.photoCount ? `${g.photoCount} photo${g.photoCount > 1 ? "s" : ""}` : "Vide"}</em>${g.favoriteCount ? `<em class="coeur">♥ ${g.favoriteCount}</em>` : ""}</span>
      </button>
      <div><p class="g-nom"><strong>${escapeHtml(g.name)}</strong><small>${date}</small></p>
      <p class="g-sous">${g.title ? `${escapeHtml(g.title)} · ` : ""}${g.motdepasse ? `<code title="Mot de passe client">${escapeHtml(g.motdepasse)}</code>` : "Lien seul"}</p></div>
      <div class="g-actions">
        <button type="button" class="btn btn-primary btn-small f-open">Ouvrir</button>
        <button type="button" class="btn-outline btn-small f-copy">Copier le lien</button>
        <button type="button" class="a-rond danger f-delete" aria-label="Supprimer la galerie ${escapeHtml(g.name).replace(/"/g, "&quot;")}" title="Supprimer">${window.A.ico("corbeille")}</button>
      </div>`;
    tuile.querySelectorAll(".f-open").forEach((b) => b.addEventListener("click", () => openGallery(g.id, g.token, g.name, g.title)));
    tuile.querySelector(".f-copy").addEventListener("click", () => copyClientLink(g.token));
    tuile.querySelector(".f-delete").addEventListener("click", () => deleteGallery(g.id, g.name));
    grille.appendChild(tuile);
    if (g.photoCount) regardCouvertures.observe(Object.assign(tuile, { galerie: g }));
  });
  list.appendChild(grille);
  ouvrirDepuisAdresse(galleries);
}

// La couverture de chaque galerie, demandée seulement quand sa tuile arrive à l'écran.
const regardCouvertures = new IntersectionObserver(
  (entrees) =>
    entrees.forEach(async (e) => {
      if (!e.isIntersecting) return;
      regardCouvertures.unobserve(e.target);
      const g = e.target.galerie;
      try {
        const d = await apiFetch(`/api/admin/galleries/${g.id}`);
        const fichier = d.couverture || (d.photos && d.photos[0] && d.photos[0].filename);
        if (!fichier) return;
        const img = new Image();
        img.alt = "";
        img.onload = () => e.target.querySelector(".g-couv > .ico").replaceWith(img);
        img.src = photoUrl(g.token, fichier, "thumb");
      } catch {
        // sans couverture, la tuile garde son icône
      }
    }),
  { rootMargin: "200px" }
);

// Le tableau de bord ouvre directement une galerie : galerie-admin/#<identifiant>
// (lu une seule fois, à l'arrivée : ensuite, « Toutes les galeries » ramène bien à la liste)
function ouvrirDepuisAdresse(galleries) {
  const g = galerieVoulue && galleries.find((x) => x.id === galerieVoulue);
  galerieVoulue = "";
  if (g) openGallery(g.id, g.token, g.name, g.title);
}

async function copyClientLink(token) {
  const link = clientLinkFor(token);
  try {
    await navigator.clipboard.writeText(link);
    showStatus("Lien copié dans le presse-papiers ✓", "success");
  } catch {
    window.prompt("Copie ce lien :", link);
  }
}

// ---------- Mot de passe client ----------

// Demande au Worker un mot de passe facile à dicter (ex : Pivoine-Sable-48).
// Si le Worker n'est pas à jour, le champ reste vide (rien ne casse).
async function motDePasseSuggere() {
  try {
    const { motdepasse } = await apiFetch("/api/admin/mot-de-passe");
    return motdepasse || "";
  } catch {
    return "";
  }
}

async function proposerMotDePasseCreation() {
  const champ = document.getElementById("new-gallery-password");
  champ.value = await motDePasseSuggere();
}

// Case « Sans mot de passe » à la création : le lien ouvre directement la galerie.
function majCreationSansMotDePasse() {
  const sans = document.getElementById("new-gallery-nopass").checked;
  document.getElementById("new-gallery-password").disabled = sans;
  document.getElementById("new-password-btn").disabled = sans;
  document.getElementById("new-password-hint").textContent = sans
    ? "Sans mot de passe : le lien ouvre directement la galerie, sans choix client/invité ni espace client. Tu pourras en ajouter un plus tard."
    : "Le client le tape pour retrouver ce shooting dans l'espace client. Tu peux le changer ; sinon celui-ci est utilisé.";
}

document.getElementById("new-gallery-nopass").addEventListener("change", async () => {
  majCreationSansMotDePasse();
  const champ = document.getElementById("new-gallery-password");
  if (document.getElementById("new-gallery-nopass").checked) champ.value = "";
  else if (!champ.value) await proposerMotDePasseCreation();
});

document.getElementById("new-password-btn").addEventListener("click", proposerMotDePasseCreation);

document.getElementById("create-gallery-btn").addEventListener("click", async () => {
  const nameInput = document.getElementById("new-gallery-name");
  const titleInput = document.getElementById("new-gallery-title");
  const name = nameInput.value.trim();
  const title = titleInput.value.trim();
  if (!name) {
    showStatus("Le nom du client est requis.", "error");
    return;
  }
  try {
    showStatus("Création…", "loading");
    const sansMdp = document.getElementById("new-gallery-nopass").checked;
    const motdepasse = document.getElementById("new-gallery-password").value.trim();
    const creee = await apiFetch("/api/admin/galleries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, title, motdepasse }),
    });
    // Le Worker en génère un si on n'en envoie pas : pour « sans mot de passe », on le retire aussitôt.
    if (sansMdp) {
      await apiFetch(`/api/admin/galleries/${creee.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ motdepasse: "" }),
      });
    }
    nameInput.value = "";
    titleInput.value = "";
    document.getElementById("new-gallery-password").value = "";
    document.getElementById("new-gallery-nopass").checked = false;
    majCreationSansMotDePasse();
    showStatus("Galerie créée ✓", "success"); // son mot de passe client apparaît sur sa tuile
    dialogueNouvelle.close();
    proposerMotDePasseCreation();
    loadGalleries();
  } catch (e) {
    showStatus(`Erreur : ${e.message}`, "error");
  }
});

async function deleteGallery(id, name) {
  if (!confirm(`Supprimer définitivement la galerie « ${name} » et toutes ses photos ?`)) return;
  try {
    showStatus("Suppression…", "loading");
    await apiFetch(`/api/admin/galleries/${id}`, { method: "DELETE" });
    showStatus("Galerie supprimée ✓", "success");
    loadGalleries();
  } catch (e) {
    showStatus(`Erreur : ${e.message}`, "error");
  }
}

// ---------- Détail d'une galerie ----------

let currentGalleryId = null;
let currentGalleryToken = null;
let currentGalleryName = null;
let currentPhotoNames = [];
let currentMotDePasse = "";
let currentCouverture = null; // nom de la photo de couverture actuelle
let currentCouvertureVersion = null; // version haute qualité envoyée à part (ou null)

async function openGallery(id, token, name, title) {
  currentGalleryId = id;
  currentGalleryToken = token;
  currentGalleryName = name;
  document.getElementById("detail-name").textContent = name;
  document.getElementById("detail-title").textContent = title || "";
  document.getElementById("voir-galerie").href = clientLinkFor(token);
  history.replaceState(null, "", `#${encodeURIComponent(id)}`);
  document.getElementById("upload-progress-list").innerHTML = "";
  currentPhotoNames = [];
  document.getElementById("client-email-input").value = "";
  document.getElementById("gallery-message").value = "";
  currentMotDePasse = "";
  currentCouverture = null;
  currentCouvertureVersion = null;
  renderCouverture();
  const champMdp = document.getElementById("gallery-password");
  champMdp.value = "";
  champMdp.dataset.modifie = "";
  document.getElementById("gallery-nopass").checked = true;
  majCaseSansMotDePasse();
  majAideMotDePasse();
  showDetailView();
  await loadGalleryPhotos();
}

document.getElementById("copy-link-btn").addEventListener("click", () => {
  if (currentGalleryToken) copyClientLink(currentGalleryToken);
});

document.getElementById("regenerate-link-btn").addEventListener("click", async () => {
  if (!currentGalleryId) return;
  if (!confirm("Régénérer le lien ? L'ancien lien cessera immédiatement de fonctionner.")) return;
  try {
    showStatus("Régénération du lien…", "loading");
    const { token } = await apiFetch(`/api/admin/galleries/${currentGalleryId}/regenerate-link`, { method: "POST" });
    currentGalleryToken = token;
    document.getElementById("voir-galerie").href = clientLinkFor(token);
    showStatus("Nouveau lien généré ✓", "success");
  } catch (e) {
    showStatus(`Erreur : ${e.message}`, "error");
  }
});

document.getElementById("save-message-btn").addEventListener("click", async () => {
  if (!currentGalleryId) return;
  const message = document.getElementById("gallery-message").value.trim();
  try {
    showStatus("Enregistrement…", "loading");
    await apiFetch(`/api/admin/galleries/${currentGalleryId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    showStatus(message ? "Mot enregistré ✓ : il s'affiche sous la couverture." : "Mot retiré ✓", "success");
  } catch (e) {
    // Worker pas encore mis à jour : la route n'existe pas
    const ancien = /Introuvable|404/.test(e.message);
    showStatus(ancien ? "Pour activer cette fonction, il faut mettre à jour le Worker Cloudflare (colle la dernière version du code, comme pour les statistiques)." : `Erreur : ${e.message}`, "error");
  }
});

// Case « Sans mot de passe » du détail : désactive le champ (le mot de passe sera retiré à l'enregistrement).
function majCaseSansMotDePasse() {
  const sans = document.getElementById("gallery-nopass").checked;
  document.getElementById("gallery-password").disabled = sans;
  document.getElementById("gallery-password-propose").disabled = sans;
  document.getElementById("gallery-password-copy").disabled = sans;
}

function majAideMotDePasse() {
  const aide = document.getElementById("gallery-password-hint");
  if (!aide) return;
  aide.textContent = currentMotDePasse
    ? "Changer le mot de passe déconnecte les clients déjà connectés : ils devront taper le nouveau. « Régénérer le lien » coupe l'ancien lien aux invités, mais pas aux clients."
    : "Sans mot de passe, la galerie s'ouvre directement avec le lien : pas de choix client/invité, pas d'espace client. Enregistre un mot de passe pour les activer.";
}

document.getElementById("gallery-password").addEventListener("input", (e) => {
  e.target.dataset.modifie = "1";
});

document.getElementById("gallery-nopass").addEventListener("change", async (e) => {
  const champ = document.getElementById("gallery-password");
  champ.dataset.modifie = "1";
  if (e.target.checked) champ.value = "";
  else if (!champ.value) champ.value = (await motDePasseSuggere()) || "";
  majCaseSansMotDePasse();
});

document.getElementById("gallery-password-propose").addEventListener("click", async () => {
  const mdp = await motDePasseSuggere();
  if (!mdp) {
    showStatus("Pour proposer un mot de passe, il faut mettre à jour le Worker Cloudflare (colle la dernière version du code).", "error");
    return;
  }
  const champ = document.getElementById("gallery-password");
  champ.value = mdp;
  champ.dataset.modifie = "1";
});

document.getElementById("gallery-password-copy").addEventListener("click", async () => {
  const valeur = document.getElementById("gallery-password").value.trim();
  if (!valeur) return;
  try {
    await navigator.clipboard.writeText(valeur);
    showStatus("Mot de passe copié ✓", "success");
  } catch {
    window.prompt("Copie le mot de passe :", valeur);
  }
});

document.getElementById("gallery-password-save").addEventListener("click", async () => {
  if (!currentGalleryId) return;
  const champ = document.getElementById("gallery-password");
  const sans = document.getElementById("gallery-nopass").checked;
  const motdepasse = sans ? "" : champ.value.trim();
  if (!sans && !motdepasse) {
    showStatus("Saisis un mot de passe, ou coche « Sans mot de passe ».", "error");
    return;
  }
  if (!motdepasse && currentMotDePasse && !confirm("Retirer le mot de passe ? La galerie s'ouvrira directement avec le lien, sans espace client, et les clients connectés perdent leur accès.")) return;
  if (motdepasse && currentMotDePasse && motdepasse !== currentMotDePasse && !confirm("Changer le mot de passe ? Les clients déjà connectés devront taper le nouveau.")) return;
  try {
    showStatus("Enregistrement…", "loading");
    const maj = await apiFetch(`/api/admin/galleries/${currentGalleryId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ motdepasse }),
    });
    currentMotDePasse = maj.motdepasse || "";
    champ.value = currentMotDePasse;
    champ.dataset.modifie = "";
    document.getElementById("gallery-nopass").checked = !currentMotDePasse;
    majCaseSansMotDePasse();
    majAideMotDePasse();
    showStatus(currentMotDePasse ? `Mot de passe enregistré ✓ ${currentMotDePasse}` : "Mot de passe retiré ✓", "success");
  } catch (e) {
    showStatus(`Erreur : ${e.message}`, "error");
  }
});

document.getElementById("send-email-btn").addEventListener("click", () => {
  const emailInput = document.getElementById("client-email-input");
  const email = emailInput.value.trim();
  if (!email) {
    showStatus("L'email du client est requis.", "error");
    return;
  }
  if (!currentGalleryToken) return;
  window.location.href = lienEmailClient(email);
});

// Message pré-rempli pour le client (avec le mot de passe s'il y en a un).
function lienEmailClient(email) {
  const link = clientLinkFor(currentGalleryToken);
  const subject = `Vos photos${currentGalleryName ? ` — ${currentGalleryName}` : ""}`;
  const body = currentMotDePasse
    ? `Bonjour,\n\nVos photos sont en ligne. Vous pouvez les consulter et les télécharger ici :\n${link}\n\nSur cette page, choisissez « Je suis le client » et tapez le mot de passe ci-dessous. Vous pourrez ensuite retrouver ce shooting à tout moment dans l'espace client de mon site (sur cet appareil), et mettre des cœurs sur vos photos préférées : je reçois votre sélection.\n\nMot de passe : ${currentMotDePasse}\n\nPour vos invités, transmettez uniquement le lien (sans le mot de passe) : ils pourront voir et télécharger les photos.\n\nBien à vous,\nNicolas Leveugle`
    : `Bonjour,\n\nVos photos sont en ligne. Vous pouvez les consulter et les télécharger ici :\n${link}\n\nBien à vous,\nNicolas Leveugle`;
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

async function loadGalleryPhotos() {
  const grid = document.getElementById("photos-grid");
  try {
    const gallery = await apiFetch(`/api/admin/galleries/${currentGalleryId}`);
    currentFavoris = new Set(gallery.favoris || []);
    // Parties (décembre 2026). Un serveur pas encore mis à jour ne renvoie pas « parties ».
    partiesSupportees = Array.isArray(gallery.parties);
    currentParties = gallery.parties || [];
    currentPhotos = gallery.photos || [];
    partiesModifiees = false;
    photosSelection.clear();
    if (filtrePartie !== "_toutes" && filtrePartie !== "_sans" && !currentParties.some((p) => p.id === filtrePartie)) filtrePartie = "_toutes";
    renderParties();
    currentPhotoNames = (gallery.photos || []).map((p) => p.filename);
    document.getElementById("gallery-message").value = gallery.message || "";
    currentCouverture = gallery.couverture || null;
    currentCouvertureVersion = gallery.couvertureHd ? gallery.couvertureVersion || "1" : null;
    currentMotDePasse = gallery.motdepasse || "";
    const champMdp = document.getElementById("gallery-password");
    if (!champMdp.dataset.modifie) {
      champMdp.value = currentMotDePasse;
      document.getElementById("gallery-nopass").checked = !currentMotDePasse;
      majCaseSansMotDePasse();
    }
    majAideMotDePasse();
    renderFavorisResume(gallery.favorisUpdatedAt);
    renderPhotosGrid();
    renderCouverture();
  } catch (e) {
    grid.innerHTML = "";
    showStatus(`Erreur : ${e.message}`, "error");
  }
}

// ---------- Favoris choisis par le client ----------

let currentFavoris = new Set();

/** Nom d'origine de la photo (sans le préfixe ajouté à l'envoi) : « 1739…-dsc4139.jpg » → « DSC4139 ». */
function nomOrigine(filename) {
  return filename
    .replace(/^\d+-/, "")
    .replace(/^-+/, "")
    .replace(/\.[^.]+$/, "")
    .toUpperCase();
}

function renderFavorisResume(updatedAt) {
  const el = document.getElementById("favoris-resume");
  if (!el) return;
  if (!currentFavoris.size) {
    el.innerHTML = `<span class="admin-hint">Le client n'a pas encore choisi de favoris.</span>`;
    return;
  }
  const date = updatedAt ? new Date(updatedAt).toLocaleString("fr-BE", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "";
  el.innerHTML = `
    <strong>♥ ${currentFavoris.size} favori${currentFavoris.size > 1 ? "s" : ""}</strong>
    <span class="admin-hint">${date ? `mis à jour le ${escapeHtml(date)}` : ""}</span>
    <button type="button" class="btn-outline btn-small" id="copier-favoris-btn">Copier la liste</button>
  `;
  document.getElementById("copier-favoris-btn").addEventListener("click", async () => {
    // Une liste de noms, à coller dans l'Assistant photo (ou à chercher dans Lightroom).
    const texte = [...currentFavoris].map(nomOrigine).join(" ");
    try {
      await navigator.clipboard.writeText(texte);
      showStatus("Liste des favoris copiée ✓ — collez-la dans l'Assistant photo (Favoris du client).", "success");
    } catch {
      prompt("Copiez la liste des favoris :", texte);
    }
  });
}

function photoUrl(token, filename, variant) {
  return `${API_BASE}/api/gallery/${token}/photo/${encodeURIComponent(filename)}?variant=${variant}`;
}

// ---------- Photo de couverture ----------

let suiviCouverture = 0;

// Une couverture plein écran sur téléphone (≈ 1170 × 2530 px d'écran) recadre la photo :
// plus l'agrandissement nécessaire est fort, plus elle paraît molle ou pixellisée.
function evaluerNettete(largeur, hauteur) {
  const agrandissement = Math.max(1170 / largeur, 2532 / hauteur);
  if (agrandissement <= 1.15) return { niveau: "ok", texte: "✓ Nette sur téléphone comme sur ordinateur." };
  if (agrandissement <= 1.7) {
    return { niveau: "attention", texte: `⚠ Un peu juste en plein écran sur téléphone (photo agrandie ×${agrandissement.toFixed(1).replace(".", ",")}). Envoie une version haute qualité pour être sûr qu'elle soit nette.` };
  }
  return { niveau: "mauvais", texte: "✗ Trop petite pour un écran de téléphone : elle apparaîtra pixellisée. Envoie une version plus grande." };
}

function renderCouverture() {
  const img = document.getElementById("couv-img");
  const vide = document.getElementById("couv-vide");
  const etat = document.getElementById("couv-etat");
  const qualite = document.getElementById("couv-qualite");
  const retirer = document.getElementById("couv-hd-retirer");
  const envoyer = document.getElementById("couv-hd-btn");
  const suivi = ++suiviCouverture;
  if (!currentCouverture) {
    img.hidden = true;
    vide.hidden = false;
    qualite.hidden = true;
    retirer.hidden = true;
    envoyer.disabled = true;
    etat.textContent = "Ajoute des photos : la première sert de couverture.";
    return;
  }
  envoyer.disabled = false;
  vide.hidden = true;
  img.hidden = false;
  img.src = photoUrl(currentGalleryToken, currentCouverture, "thumb");
  retirer.hidden = !currentCouvertureVersion;
  envoyer.textContent = currentCouvertureVersion ? "Remplacer la version haute qualité" : "Envoyer une version haute qualité";
  etat.textContent = currentCouvertureVersion ? "Version haute qualité en place pour cette couverture." : `Couverture : ${currentCouverture}`;
  qualite.hidden = false;
  qualite.className = "couv-qualite";
  qualite.textContent = "Vérification de la netteté…";
  // On mesure ce que le client reçoit vraiment : la version haute qualité, sinon la photo d'origine.
  const mesure = new Image();
  mesure.onload = () => {
    if (suivi !== suiviCouverture) return;
    const r = evaluerNettete(mesure.naturalWidth, mesure.naturalHeight);
    qualite.className = `couv-qualite ${r.niveau}`;
    qualite.textContent = `${mesure.naturalWidth} × ${mesure.naturalHeight} px. ${r.texte}`;
  };
  mesure.onerror = () => {
    if (suivi === suiviCouverture) qualite.hidden = true;
  };
  mesure.src = currentCouvertureVersion
    ? `${API_BASE}/api/gallery/${currentGalleryToken}/cover?v=${encodeURIComponent(currentCouvertureVersion)}`
    : photoUrl(currentGalleryToken, currentCouverture, "original");
}

async function definirCouverture(filename) {
  if (!currentGalleryId || filename === currentCouverture) return;
  try {
    showStatus("Changement de la couverture…", "loading");
    await apiFetch(`/api/admin/galleries/${currentGalleryId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ couverture: filename }),
    });
    showStatus("Couverture changée ✓", "success");
    await loadGalleryPhotos();
  } catch (e) {
    const ancien = /Introuvable|404|Requête invalide/.test(e.message);
    showStatus(ancien ? "Pour activer cette fonction, il faut mettre à jour le Worker Cloudflare (colle la dernière version du code)." : `Erreur : ${e.message}`, "error");
  }
}

const COUVERTURE_HD_MAX = 4096;

// Version nette de la couverture : jusqu'à 4096 px sur le grand côté (JPEG), sans jamais agrandir.
async function preparerCouvertureHd(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Format illisible par le navigateur : exporte la photo en JPEG.");
  }
  try {
    const grand = Math.max(bitmap.width, bitmap.height);
    if (grand <= COUVERTURE_HD_MAX && /^image\/jpeg$/.test(file.type) && file.size <= 20 * 1024 * 1024) return file;
    const blob = await canvasVersBlob(redimensionner(bitmap, COUVERTURE_HD_MAX), 0.92);
    if (!blob) throw new Error("Préparation de l'image impossible.");
    return blob;
  } finally {
    if (typeof bitmap.close === "function") bitmap.close();
  }
}

document.getElementById("couv-hd-btn").addEventListener("click", () => document.getElementById("couv-hd-input").click());

document.getElementById("couv-hd-input").addEventListener("change", async (e) => {
  const fichier = e.target.files && e.target.files[0];
  e.target.value = "";
  if (!fichier || !currentGalleryId) return;
  try {
    showStatus("Préparation de la couverture…", "loading");
    const image = await preparerCouvertureHd(fichier);
    const form = new FormData();
    form.append("cover", image, "cover.jpg");
    showStatus("Envoi de la couverture haute qualité…", "loading");
    await apiFetch(`/api/admin/galleries/${currentGalleryId}/cover-hd`, { method: "POST", body: form });
    showStatus("Version haute qualité en place ✓", "success");
    await loadGalleryPhotos();
  } catch (err) {
    const ancien = /Introuvable|404/.test(err.message);
    showStatus(ancien ? "Pour activer cette fonction, il faut mettre à jour le Worker Cloudflare (colle la dernière version du code)." : `Erreur : ${err.message}`, "error");
  }
});

document.getElementById("couv-hd-retirer").addEventListener("click", async () => {
  if (!currentGalleryId || !confirm("Retirer la version haute qualité ? La couverture reprendra la photo de la galerie.")) return;
  try {
    await apiFetch(`/api/admin/galleries/${currentGalleryId}/cover-hd`, { method: "DELETE" });
    showStatus("Version haute qualité retirée ✓", "success");
    await loadGalleryPhotos();
  } catch (err) {
    showStatus(`Erreur : ${err.message}`, "error");
  }
});

function renderPhotosGrid() {
  const grid = document.getElementById("photos-grid");
  grid.innerHTML = "";
  renderFiltresPhotos();
  const nomPartie = new Map(currentParties.map((p) => [p.id, p.nom]));
  photosFiltrees().forEach((photo) => {
    const tile = document.createElement("div");
    tile.className = "galerie-photo-tile";
    if (photosSelection.has(photo.filename)) tile.classList.add("est-selectionnee");
    const favori = currentFavoris.has(photo.filename);
    if (favori) tile.classList.add("favori");
    tile.innerHTML = `
      <img src="${photoUrl(currentGalleryToken, photo.filename, "thumb")}" alt="" loading="lazy" />
      ${favori ? `<span class="favori-badge" title="Favori du client">♥</span>` : ""}
      <button type="button" class="cover-btn${photo.filename === currentCouverture ? " est-couverture" : ""}" title="${photo.filename === currentCouverture ? "Photo de couverture actuelle" : "Choisir comme photo de couverture"}" aria-label="Choisir comme photo de couverture">★</button>
      ${photo.filename === currentCouverture ? `<span class="cover-badge">Couverture</span>` : ""}
      <button type="button" class="delete-btn" title="Supprimer cette photo">×</button>
      ${currentParties.length ? `<button type="button" class="select-btn" aria-pressed="${photosSelection.has(photo.filename)}" title="Sélectionner pour la mettre dans une partie">✓</button>` : ""}
      ${currentParties.length && filtrePartie === "_toutes" && nomPartie.has(photo.partie) ? `<span class="partie-badge">${escapeHtml(nomPartie.get(photo.partie))}</span>` : ""}
    `;
    const sel = tile.querySelector(".select-btn");
    if (sel)
      sel.addEventListener("click", () => {
        if (photosSelection.has(photo.filename)) photosSelection.delete(photo.filename);
        else photosSelection.add(photo.filename);
        tile.classList.toggle("est-selectionnee", photosSelection.has(photo.filename));
        sel.setAttribute("aria-pressed", String(photosSelection.has(photo.filename)));
        majBarreDeplacer();
      });
    tile.querySelector(".cover-btn").addEventListener("click", () => definirCouverture(photo.filename));
    tile.querySelector(".delete-btn").addEventListener("click", () => deletePhoto(photo.filename));
    grid.appendChild(tile);
  });
}

async function deletePhoto(filename) {
  if (!confirm("Supprimer cette photo ?")) return;
  try {
    await apiFetch(`/api/admin/galleries/${currentGalleryId}/photos/${encodeURIComponent(filename)}`, {
      method: "DELETE",
    });
    loadGalleryPhotos();
  } catch (e) {
    showStatus(`Erreur : ${e.message}`, "error");
  }
}

// ---------- Envoi des photos : léger, patient, reprenable ----------
//
// Les photos sont réduites dans le navigateur avant l'envoi (mode « allégé »),
// envoyées 1 ou 2 à la fois, réessayées en cas d'échec, et on peut mettre
// l'envoi en pause. Les fichiers RAW ne peuvent pas être lus par un navigateur :
// ils sont refusés avec un message clair plutôt qu'envoyés en pleine taille.

const EXT_RAW = /\.(nef|nrw|arw|srf|sr2|cr2|cr3|crw|raf|orf|rw2|rwl|dng|pef|srw|3fr|iiq|erf|kdc|mrw|x3f|raw)$/i;
const DIMENSION_ALLEGEE = 2400;
const QUALITE_ALLEGEE = 0.85;
const CLE_OPTIONS_ENVOI = "galerie-admin-envoi";

function lireOptionsEnvoi() {
  try {
    return { qualite: "allegee", debit: "normal", ...JSON.parse(localStorage.getItem(CLE_OPTIONS_ENVOI) || "{}") };
  } catch {
    return { qualite: "allegee", debit: "normal" };
  }
}
function ecrireOptionsEnvoi() {
  const o = { qualite: document.getElementById("envoi-qualite").value, debit: document.getElementById("envoi-debit").value };
  try {
    localStorage.setItem(CLE_OPTIONS_ENVOI, JSON.stringify(o));
  } catch {}
  return o;
}

function canvasVersBlob(canvas, qualite) {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", qualite));
}

function redimensionner(bitmap, maxDim) {
  const echelle = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * echelle));
  const h = Math.max(1, Math.round(bitmap.height * echelle));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d").drawImage(bitmap, 0, 0, w, h);
  return canvas;
}

/** Prépare ce qui sera envoyé : l'image (allégée ou d'origine) et sa miniature. La photo n'est lue qu'une fois. */
async function preparer(file, qualite) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Format illisible par le navigateur : exporte la photo en JPEG.");
  }
  try {
    const miniature = await canvasVersBlob(redimensionner(bitmap, THUMB_MAX_DIMENSION), THUMB_QUALITY);
    if (!miniature) throw new Error("Miniature impossible.");
    const nom = file.name;
    if (qualite === "pleine") return { original: file, nom, thumb: miniature };
    const grand = Math.max(bitmap.width, bitmap.height);
    const dejaLegere = grand <= DIMENSION_ALLEGEE && file.size <= 1.6 * 1024 * 1024 && /jpe?g$/i.test(file.name);
    if (dejaLegere) return { original: file, nom, thumb: miniature };
    const allegee = await canvasVersBlob(redimensionner(bitmap, DIMENSION_ALLEGEE), QUALITE_ALLEGEE);
    if (!allegee) throw new Error("Réduction impossible.");
    // On garde le nom d'origine (DSC4139) : c'est lui qui sert à retrouver la photo dans Lightroom.
    return { original: allegee, nom: nom.replace(/\.[^.]+$/, "") + ".jpg", thumb: miniature };
  } finally {
    if (typeof bitmap.close === "function") bitmap.close();
  }
}

// ---------- Envoi (glisser-déposer, file d'attente, progression) ----------

function createProgressRow(filename) {
  const list = document.getElementById("upload-progress-list");
  const row = document.createElement("div");
  row.className = "galerie-upload-row";
  row.innerHTML = `
    <span class="name">${escapeHtml(filename)}</span>
    <span class="bar-track"><span class="bar-fill"></span></span>
    <span class="status-label">En attente</span>
  `;
  list.appendChild(row);
  return row;
}

function updateProgressRow(row, fraction) {
  row.querySelector(".bar-fill").style.width = `${Math.round(fraction * 100)}%`;
  row.querySelector(".status-label").textContent = `${Math.round(fraction * 100)} %`;
}

function setRowLabel(row, texte) {
  row.querySelector(".status-label").textContent = texte;
}

function markProgressRowDone(row) {
  row.classList.add("done");
  row.querySelector(".bar-fill").style.width = "100%";
  setRowLabel(row, "Envoyée");
  // La liste reste courte : seules les photos à vérifier restent affichées.
  setTimeout(() => row.remove(), 2500);
}

function markProgressRowError(row, message) {
  row.classList.add("error");
  setRowLabel(row, "Échec");
  row.title = message;
  const detail = document.createElement("span");
  detail.className = "upload-detail";
  detail.textContent = message;
  row.appendChild(detail);
}

function markProgressRowSkipped(row, message) {
  row.classList.add("skipped");
  setRowLabel(row, message);
}

function uploadPhotoRequest(id, prepare, onProgress) {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("filename", prepare.nom);
    form.append("original", prepare.original, prepare.nom);
    form.append("thumb", prepare.thumb, prepare.nom);
    // Partie choisie au moment de l'envoi (lue à chaque photo : on peut en changer entre deux lots).
    const partie = document.getElementById("envoi-partie")?.value || "";
    if (partie && partiesSupportees) form.append("partie", partie);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE}/api/admin/galleries/${id}/photos`);
    xhr.setRequestHeader("Authorization", `Bearer ${getSession()}`);
    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) onProgress(e.loaded / e.total);
    });
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText));
      } else if (xhr.status === 401) {
        const err = new Error("Session expirée.");
        err.session = true;
        reject(err);
      } else {
        let message = `Erreur serveur (${xhr.status})`;
        try {
          message = JSON.parse(xhr.responseText).error || message;
        } catch {}
        reject(new Error(message));
      }
    };
    xhr.onerror = () => reject(new Error("Erreur réseau pendant l'envoi."));
    xhr.send(form);
  });
}

/** Nom sans préfixe, sans extension, en minuscules : sert à reconnaître une photo déjà envoyée. */
function cleDoublon(nom) {
  return String(nom || "")
    .toLowerCase()
    .replace(/[^a-z0-9.\-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^\d+-/, "")
    .replace(/^-+/, "")
    .replace(/\.[^.]+$/, "");
}

const envoi = {
  actif: false,
  pause: false,
  file: [],
  total: 0,
  envoyees: 0,
  echecs: [],
  debuts: [],
  premier: 0,
  octets: 0,
};

function attendre(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function formaterDuree(ms) {
  const min = Math.max(1, Math.round(ms / 60000));
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")}`;
}

function majResumeEnvoi(fin) {
  const bloc = document.getElementById("envoi-resume");
  if (!bloc) return;
  const traitees = envoi.envoyees + envoi.echecs.length;
  bloc.hidden = envoi.total === 0;
  const pct = envoi.total ? Math.round((traitees / envoi.total) * 100) : 0;
  document.getElementById("envoi-barre").style.width = `${pct}%`;
  let texte = `${envoi.envoyees} / ${envoi.total} photos envoyées`;
  if (envoi.echecs.length) texte += ` · ${envoi.echecs.length} à relancer`;
  if (!fin && envoi.envoyees >= 3) {
    const ecoule = Date.now() - envoi.premier;
    const reste = (ecoule / envoi.envoyees) * (envoi.total - traitees);
    if (!envoi.pause) texte += ` · il reste environ ${formaterDuree(reste)}`;
  }
  if (envoi.pause && !fin) texte += " · en pause";
  if (fin) texte += envoi.echecs.length ? " · terminé, quelques photos n'ont pas pu partir" : " · terminé ✓";
  document.getElementById("envoi-texte").textContent = texte;
  document.getElementById("envoi-pause").hidden = fin || !envoi.actif;
  document.getElementById("envoi-pause").textContent = envoi.pause ? "▶ Reprendre" : "⏸ Pause";
  document.getElementById("envoi-relancer").hidden = !(fin && envoi.echecs.length);
}

async function envoyerUne(item, options) {
  const { file, row } = item;
  let essais = 0;
  for (;;) {
    while (envoi.pause) await attendre(400);
    try {
      setRowLabel(row, essais ? `Nouvel essai ${essais}…` : "Préparation…");
      const prepare = await preparer(file, options.qualite);
      const debut = Date.now();
      await uploadPhotoRequest(currentGalleryId, prepare, (p) => updateProgressRow(row, p));
      envoi.octets += prepare.original.size || 0;
      return Date.now() - debut;
    } catch (err) {
      if (err.session) {
        // Session expirée pendant l'envoi : on se reconnecte tout seul, sans perdre la file.
        if (essais < 3 && (await reconnecterSilencieusement())) {
          essais++;
          continue;
        }
        clearSession();
        showLoginScreen("Session expirée, reconnecte-toi.");
        err.fatal = true;
        throw err;
      }
      if (err.fatal || /Format illisible|Miniature|Réduction/.test(err.message) || essais >= 2) throw err;
      essais++;
      row.querySelector(".bar-fill").style.width = "0%";
      await attendre(2000 * essais);
    }
  }
}

async function demarrerEnvoi(items, options) {
  envoi.file.push(...items);
  if (envoi.actif) {
    envoi.total += items.length;
    majResumeEnvoi(false);
    return;
  }
  envoi.actif = true;
  envoi.pause = false;
  envoi.total = items.length;
  envoi.envoyees = 0;
  envoi.echecs = [];
  envoi.premier = Date.now();
  majResumeEnvoi(false);
  window.addEventListener("beforeunload", avantFermeture);

  const simultanees = options.debit === "discret" ? 1 : 2;
  async function ouvrier() {
    while (envoi.file.length) {
      const item = envoi.file.shift();
      try {
        const duree = await envoyerUne(item, options);
        envoi.envoyees++;
        markProgressRowDone(item.row);
        // Débit discret : on laisse autant de temps de repos que d'envoi pour ne pas saturer la connexion.
        if (options.debit === "discret") await attendre(Math.min(8000, Math.max(500, duree)));
      } catch (err) {
        envoi.echecs.push(item);
        markProgressRowError(item.row, err.message);
      }
      majResumeEnvoi(false);
    }
  }
  await Promise.all(Array.from({ length: Math.min(simultanees, items.length) }, ouvrier));
  envoi.actif = false;
  window.removeEventListener("beforeunload", avantFermeture);
  majResumeEnvoi(true);
  loadGalleryPhotos();
}

function avantFermeture(e) {
  e.preventDefault();
  e.returnValue = "";
}

async function uploadFiles(files) {
  const options = ecrireOptionsEnvoi();
  const dejaEnvoyees = new Set((currentPhotoNames || []).map(cleDoublon));
  const items = [];
  let ignorees = 0;
  Array.from(files).forEach((file) => {
    if (EXT_RAW.test(file.name)) {
      const row = createProgressRow(file.name);
      markProgressRowSkipped(row, "RAW : à exporter en JPEG");
      row.title = "Un navigateur ne peut pas lire les fichiers RAW. Exporte la photo en JPEG depuis Lightroom (voir l'aide ci-dessus).";
      ignorees++;
      return;
    }
    if (file.type && !file.type.startsWith("image/")) return;
    if (dejaEnvoyees.has(cleDoublon(file.name))) {
      ignorees++;
      return;
    }
    dejaEnvoyees.add(cleDoublon(file.name));
    items.push({ file, row: createProgressRow(file.name) });
  });
  if (ignorees) showStatus(`${ignorees} fichier${ignorees > 1 ? "s" : ""} ignoré${ignorees > 1 ? "s" : ""} (RAW ou déjà envoyé${ignorees > 1 ? "s" : ""}).`, "info");
  if (items.length) await demarrerEnvoi(items, options);
}

document.getElementById("envoi-pause").addEventListener("click", () => {
  envoi.pause = !envoi.pause;
  majResumeEnvoi(false);
});

document.getElementById("envoi-relancer").addEventListener("click", () => {
  const reprises = envoi.echecs.splice(0);
  reprises.forEach((item) => {
    item.row.classList.remove("error");
    item.row.querySelectorAll(".upload-detail").forEach((e) => e.remove());
    item.row.querySelector(".bar-fill").style.width = "0%";
    setRowLabel(item.row, "En attente");
  });
  if (reprises.length) demarrerEnvoi(reprises, ecrireOptionsEnvoi());
});

(() => {
  const o = lireOptionsEnvoi();
  document.getElementById("envoi-qualite").value = o.qualite;
  document.getElementById("envoi-debit").value = o.debit;
  ["envoi-qualite", "envoi-debit"].forEach((id) => document.getElementById(id).addEventListener("change", ecrireOptionsEnvoi));
})();

const dropZone = document.getElementById("drop-zone");
const fileInput = document.getElementById("file-input");

dropZone.addEventListener("click", () => fileInput.click());
dropZone.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fileInput.click();
  }
});
fileInput.addEventListener("change", (e) => {
  if (e.target.files.length) uploadFiles(e.target.files);
  fileInput.value = "";
});

["dragenter", "dragover"].forEach((evt) =>
  dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropZone.classList.add("drag-over");
  })
);
["dragleave", "drop"].forEach((evt) =>
  dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropZone.classList.remove("drag-over");
  })
);
dropZone.addEventListener("drop", (e) => {
  const files = Array.from(e.dataTransfer.files || []).filter((f) => f.type.startsWith("image/"));
  if (files.length) uploadFiles(files);
});

// ---------- Parties de la galerie (décembre 2026) ----------
//
// Comme les « sets » de Pixieset. Rangé par le serveur dans galleries/<id>/parties.json :
// la liste des parties (id, nom) et la partie de chaque photo.

let partiesSupportees = false;
let currentParties = [];
let currentPhotos = [];
let partiesModifiees = false;
let filtrePartie = "_toutes";
const photosSelection = new Set();

function idPartie(nom) {
  const base = String(nom).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28) || "partie";
  let id = base;
  for (let i = 2; currentParties.some((p) => p.id === id); i++) id = `${base}-${i}`;
  return id;
}

function messageServeurAncien() {
  showStatus("Pour utiliser les parties, il faut d'abord mettre à jour le serveur des galeries (Cloudflare). Demande à Claude de te guider.", "error");
}

function renderParties() {
  const liste = document.getElementById("parties-liste");
  if (!liste) return;
  document.getElementById("parties-enregistrer").hidden = !partiesModifiees;
  liste.innerHTML = currentParties.length
    ? currentParties
        .map((p, i) => {
          const n = currentPhotos.filter((ph) => ph.partie === p.id).length;
          return `<div class="partie-ligne" data-i="${i}">
            <input type="text" maxlength="60" value="${escapeHtml(p.nom)}" aria-label="Nom de la partie" />
            <span class="partie-compte">${n} photo${n > 1 ? "s" : ""}</span>
            <button type="button" class="btn-outline btn-small" data-action="monter" title="Monter" ${i === 0 ? "disabled" : ""}>↑</button>
            <button type="button" class="btn-outline btn-small" data-action="descendre" title="Descendre" ${i === currentParties.length - 1 ? "disabled" : ""}>↓</button>
            <button type="button" class="btn-outline btn-small" data-action="retirer" title="Retirer cette partie">Retirer</button>
          </div>`;
        })
        .join("")
    : `<p class="admin-hint" style="margin:0 0 10px">Aucune partie pour l'instant.</p>`;
  liste.querySelectorAll(".partie-ligne").forEach((ligne) => {
    const i = Number(ligne.dataset.i);
    ligne.querySelector("input").addEventListener("input", (e) => {
      currentParties[i].nom = e.target.value;
      marquerPartiesModifiees();
    });
    ligne.querySelectorAll("[data-action]").forEach((b) =>
      b.addEventListener("click", () => {
        const action = b.dataset.action;
        if (action === "retirer") {
          const n = currentPhotos.filter((ph) => ph.partie === currentParties[i].id).length;
          if (!confirm(n ? `Retirer cette partie ? Ses ${n} photo${n > 1 ? "s" : ""} restent dans la galerie, sans partie.` : "Retirer cette partie ?")) return;
          currentParties.splice(i, 1);
        } else {
          const j = action === "monter" ? i - 1 : i + 1;
          [currentParties[i], currentParties[j]] = [currentParties[j], currentParties[i]];
        }
        marquerPartiesModifiees();
        renderParties();
      })
    );
  });
  // Choix de la partie à l'envoi
  const ligneEnvoi = document.getElementById("envoi-partie-ligne");
  const select = document.getElementById("envoi-partie");
  const avant = select.value;
  const enregistrees = currentParties.filter((p) => p.enregistree !== false);
  select.innerHTML = `<option value="">Aucune partie</option>` + enregistrees.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.nom)}</option>`).join("");
  select.value = enregistrees.some((p) => p.id === avant) ? avant : filtrePartie !== "_toutes" && enregistrees.some((p) => p.id === filtrePartie) ? filtrePartie : "";
  ligneEnvoi.hidden = !enregistrees.length;
  renderFiltresPhotos();
  majBarreDeplacer();
}

function marquerPartiesModifiees() {
  partiesModifiees = true;
  document.getElementById("parties-enregistrer").hidden = false;
}

document.getElementById("partie-ajouter").addEventListener("click", () => {
  const champ = document.getElementById("partie-nouvelle");
  const nom = champ.value.trim();
  if (!nom) return champ.focus();
  if (!partiesSupportees) return messageServeurAncien();
  currentParties.push({ id: idPartie(nom), nom, enregistree: false });
  champ.value = "";
  marquerPartiesModifiees();
  renderParties();
});
document.getElementById("partie-nouvelle").addEventListener("keydown", (e) => {
  if (e.key === "Enter") document.getElementById("partie-ajouter").click();
});

async function enregistrerParties(photos) {
  const corps = { parties: currentParties.map((p) => ({ id: p.id, nom: p.nom.trim() || "Sans nom" })) };
  if (photos) corps.photos = photos;
  return apiFetch(`/api/admin/galleries/${currentGalleryId}/parties`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corps),
  });
}

document.getElementById("parties-enregistrer").addEventListener("click", async () => {
  if (!partiesSupportees) return messageServeurAncien();
  try {
    showStatus("Enregistrement des parties…", "loading");
    await enregistrerParties();
    document.getElementById("parties-enregistrer").hidden = true;
    showStatus("Parties enregistrées ✓", "success");
    await loadGalleryPhotos();
  } catch (e) {
    if (/Introuvable|404/.test(e.message)) messageServeurAncien();
    else showStatus(`Erreur : ${e.message}`, "error");
  }
});

function photosFiltrees() {
  if (!currentParties.length || filtrePartie === "_toutes") return currentPhotos;
  const ids = new Set(currentParties.map((p) => p.id));
  if (filtrePartie === "_sans") return currentPhotos.filter((ph) => !ph.partie || !ids.has(ph.partie));
  return currentPhotos.filter((ph) => ph.partie === filtrePartie);
}

function renderFiltresPhotos() {
  const zone = document.getElementById("photos-filtres");
  if (!zone) return;
  const enregistrees = currentParties.filter((p) => p.enregistree !== false);
  zone.hidden = !enregistrees.length;
  if (zone.hidden) return;
  const ids = new Set(enregistrees.map((p) => p.id));
  const sans = currentPhotos.filter((ph) => !ph.partie || !ids.has(ph.partie)).length;
  // L'onglet affiché n'existe plus (partie retirée, plus de photo sans partie) : retour à « Toutes ».
  if ((filtrePartie === "_sans" && !sans) || (!filtrePartie.startsWith("_") && !ids.has(filtrePartie))) filtrePartie = "_toutes";
  const onglets = [{ id: "_toutes", nom: "Toutes", n: currentPhotos.length }, ...enregistrees.map((p) => ({ id: p.id, nom: p.nom, n: currentPhotos.filter((ph) => ph.partie === p.id).length }))];
  if (sans) onglets.push({ id: "_sans", nom: "Sans partie", n: sans });
  zone.innerHTML = onglets.map((o) => `<button type="button" data-filtre="${escapeHtml(o.id)}" aria-pressed="${o.id === filtrePartie}">${escapeHtml(o.nom)} <small>${o.n}</small></button>`).join("");
  zone.querySelectorAll("[data-filtre]").forEach((b) =>
    b.addEventListener("click", () => {
      filtrePartie = b.dataset.filtre;
      photosSelection.clear();
      renderPhotosGrid();
      majBarreDeplacer();
      const select = document.getElementById("envoi-partie");
      if (select && enregistrees.some((p) => p.id === filtrePartie)) select.value = filtrePartie;
    })
  );
}

function majBarreDeplacer() {
  const barre = document.getElementById("photos-deplacer");
  const n = photosSelection.size;
  barre.hidden = n === 0;
  if (!n) return;
  document.getElementById("photos-deplacer-compte").textContent = `${n} photo${n > 1 ? "s" : ""} sélectionnée${n > 1 ? "s" : ""}`;
  const select = document.getElementById("photos-deplacer-vers");
  const avant = select.value;
  select.innerHTML = currentParties.filter((p) => p.enregistree !== false).map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.nom)}</option>`).join("") + `<option value="">Aucune partie</option>`;
  if (Array.from(select.options).some((o) => o.value === avant)) select.value = avant;
}

document.getElementById("photos-deplacer-btn").addEventListener("click", async () => {
  if (!partiesSupportees) return messageServeurAncien();
  const vers = document.getElementById("photos-deplacer-vers").value;
  const photos = Object.fromEntries([...photosSelection].map((f) => [f, vers]));
  try {
    showStatus("Déplacement…", "loading");
    await apiFetch(`/api/admin/galleries/${currentGalleryId}/parties`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photos }),
    });
    const nom = vers ? (currentParties.find((p) => p.id === vers) || {}).nom : "aucune partie";
    showStatus(`${photosSelection.size} photo${photosSelection.size > 1 ? "s" : ""} mise${photosSelection.size > 1 ? "s" : ""} dans « ${nom} » ✓`, "success");
    photosSelection.clear();
    await loadGalleryPhotos();
  } catch (e) {
    showStatus(`Erreur : ${e.message}`, "error");
  }
});
document.getElementById("photos-deplacer-tout").addEventListener("click", () => {
  photosFiltrees().forEach((p) => photosSelection.add(p.filename));
  renderPhotosGrid();
  majBarreDeplacer();
});
document.getElementById("photos-deplacer-annuler").addEventListener("click", () => {
  photosSelection.clear();
  renderPhotosGrid();
  majBarreDeplacer();
});

// ---------- Démarrage ----------

(async function demarrer() {
  if (!getSession()) await reconnecterSilencieusement();
  if (getSession()) {
    showApp();
    showListView();
  }
})();
