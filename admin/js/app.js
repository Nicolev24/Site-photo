/* ============================================================
   ADMIN — l'ossature : connexion et changement de vue (le menu est dans cadre.js).
   Une vue = une grande feuille qui se divise en cartes (idée de la vidéo de Nicolas).
   ============================================================ */
(function () {
  "use strict";
  const A = window.A, F = window.F, { $, $$ } = F, D = A.depot, S = window.Lumiere; A.vues = A.vues || {};

  /* ---------- Connexion ---------- */
  const entree = $("#entree");
  function ecran(nom, mot = "") {
    entree.hidden = false; $("#cadre").hidden = true; const h = S.parties(Date.now()).h;
    const E = {
      mdp: [h < 5 || h >= 18 ? "Bonsoir Nicolas." : "Bonjour Nicolas.", `<label for="mdp">Ton mot de passe</label><input id="mdp" type="password" autocomplete="current-password" required><button class="a-bouton plein" type="submit"><span>Entrer</span></button><p class="erreur" role="alert"></p><button class="a-lien" type="button" data-vers="jeton">Mot de passe oublié</button>`],
      jeton: ["Mot de passe oublié.", `<p class="a-doux">Crée un nouveau jeton sur GitHub (accès « Contents » en écriture à Site-photo), colle-le ici, puis choisis un nouveau mot de passe.</p><label for="jeton">Jeton GitHub</label><input id="jeton" type="password" autocomplete="off" required><label for="neuf">Nouveau mot de passe (8 caractères au moins)</label><input id="neuf" type="password" autocomplete="new-password" minlength="8" required><label for="encore">Encore une fois</label><input id="encore" type="password" autocomplete="new-password" required><button class="a-bouton plein" type="submit"><span>Enregistrer et entrer</span></button><p class="erreur" role="alert"></p><button class="a-lien" type="button" data-vers="mdp">Revenir</button>`],
    }[nom];
    entree.innerHTML = `<form><p class="a-doux">${F.aujourdhui()}</p><h1>${F.t(E[0])}</h1>${E[1]}</form>`; const f = $("form", entree), err = $(".erreur", f), b = $("[type=submit]", f); err.textContent = mot; $("input", f).focus();
    $("[data-vers]", f).addEventListener("click", (e) => ecran(e.target.dataset.vers));
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); err.textContent = ""; b.disabled = true; b.classList.add("part");
      try {
        if (nom === "mdp") { await D.ouvrir(f.mdp.value); if (!A.galeries.relie()) A.galeries.connecter(f.mdp.value).catch(() => {}); }   // souvent le même mot de passe
        else { if (f.neuf.value !== f.encore.value) throw new Error("Les deux mots de passe ne correspondent pas."); await D.essayerJeton(f.jeton.value.trim()); await D.changerMotDePasse(f.neuf.value); }
        entrer();
      } catch (x) { err.textContent = F.fr(nom === "mdp" ? "Ce n'est pas le bon mot de passe." : /ne correspondent pas/.test(x.message) ? x.message : "Jeton refusé : invalide, expiré, ou sans accès en écriture au site."); b.disabled = false; b.classList.remove("part"); $("input", f).select(); entree.firstElementChild.animate?.([{ transform: "translateX(0)" }, { transform: "translateX(-7px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 320 }); }
    });
  }

  /* ---------- Les vues ---------- */
  let tour = 0, quitter = []; const z = $("#vue"), deux = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  A.carte = (l, contenu, o = {}) => `<section class="a-carte ${o.classe || ""}" style="--l:${l};--lt:${o.lt || 6}"${o.id ? ` id="${o.id}"` : ""}>${o.titre ? `<header><div><h2>${F.t(o.titre)}</h2>${o.sous ? `<p>${F.t(o.sous)}</p>` : ""}</div>${o.outil || ""}</header>` : ""}${contenu}</section>`;
  async function aller() {
    const [nom, ...reste] = (location.hash.slice(1) || "tableau").split("/"), v = A.vues[nom] ? nom : "tableau", n = ++tour, anime = !F.calme && !document.hidden; A.pastille(v);
    if (z.childElementCount) { z.classList.add("bloc"); $("#tete").classList.add("part"); if (anime) await A.attendre(330); } if (n !== tour) return;
    quitter.forEach((f) => f()); quitter = []; z.className = "a-vue bloc"; z.replaceChildren(); scrollTo({ top: 0, behavior: "instant" });
    const ctx = { animer: [], quitter: (f) => quitter.push(f), encore: () => n === tour, titre: (t, sous = "", icone = "") => { $("#titre").innerHTML = (icone ? A.ico(icone) : "") + `<span>${F.t(t)}</span>`; $("#sous").innerHTML = F.t(sous); $("#tete").classList.remove("part"); document.title = `${t} · Admin`; }, outils: (...e) => $("#outils").replaceChildren(...e) };
    ctx.outils();
    try { await A.vues[v](z, ctx, reste.join("/")); } catch (e) { if (n !== tour) return; console.error(e); if (e.statut === 401) { D.oublier(); ecran("mdp", "Ta connexion a expiré : entre ton mot de passe."); return; } z.innerHTML = A.carte(12, `<p class="a-vide">${F.t("Impossible de charger cette page : " + e.message)}</p><button class="a-bouton" type="button" onclick="location.reload()"><span>Recharger</span></button>`); }
    if (n !== tour) return; if (anime) { await deux(); await A.attendre(90); } z.classList.remove("bloc");      // la feuille se divise
    if (anime) await A.attendre(300); if (n === tour) ctx.animer.forEach((f, i) => setTimeout(f, anime ? i * 55 : 0));
  }
  A.recharger = aller;

  const sortir = () => { if (A.modifie?.() && !confirm("Des changements ne sont pas publiés. Se déconnecter quand même ?")) return; D.oublier(); location.hash = ""; location.reload(); };
  function entrer() { entree.hidden = true; entree.innerHTML = ""; $("#cadre").hidden = false; A.poserMenu({ sortir }); aller(); }
  let ancien = location.hash; addEventListener("hashchange", () => { if (location.hash === ancien) return; ancien = location.hash; if (!$("#cadre").hidden) aller(); });
  addEventListener("beforeunload", (e) => { if (A.modifie?.()) e.preventDefault(); });

  A.demarrer = async () => { if (D.jeton()) return entrer(); ecran((await D.coffre()) ? "mdp" : "jeton"); };
})();
