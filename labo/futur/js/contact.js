/* CONTACT — une phrase à compléter plutôt qu'un formulaire. Le bouton devient la barre d'envoi. */
(function () {
  "use strict";
  const F = window.F, { $, $$ } = F, S = window.Lumiere, q = new URLSearchParams(location.search);
  (async () => {
    F.charpente(); const [t, c, pg] = await Promise.all([F.lire("tarifs.json"), F.lire("contact.json"), F.lire("pages/contact.json")]), u = F.univers(), p = S.parties(Date.now()), auj = `${p.a}-${String(p.m).padStart(2, "0")}-${String(p.j).padStart(2, "0")}`;
    const nomC = (x) => x.nom.replace("Photos de votre commerce", "Vos photos"), choix = (v) => t.projets.filter((x) => x.univers === v).map((x) => `<optgroup label="${F.t(x.nom)}">${x.formules.length ? x.formules.map((f) => `<option>${F.t(`${nomC(x)} : ${f.nom}`)}</option>`).join("") : "<option>Site web (devis)</option>"}</optgroup>`).join("");
    const titre = pg.sections[0].data.title, champ = (h) => `<span class="champ">${h}<span aria-hidden="true"></span></span>`;
    $("#contact-page").innerHTML = `<section class="c-tete grille"><h1 class="t-xl point">${F.t(titre)}</h1>
      <form class="phrase" novalidate>
        <span class="l">Bonjour Nicolas, je m’appelle</span> ${champ('<input name="nom" autocomplete="name" placeholder="votre nom" aria-label="Votre nom" required>')}<span class="l">. J’aimerais réserver</span> ${champ(`<select name="type" aria-label="Formule souhaitée"><option>une séance, à définir</option>${choix(u)}${choix(u === "commerces" ? "particuliers" : "commerces")}</select>`)} <span class="l">pour le</span> ${champ(`<input type="date" name="date" min="${auj}" aria-label="Date envisagée, facultatif">`)}<span class="l">, à</span> ${champ('<input name="lieu" placeholder="votre ville" autocomplete="address-level2" aria-label="Lieu, facultatif">')}<span class="l">. Vous pouvez me répondre à</span> ${champ('<input type="email" name="email" autocomplete="email" inputmode="email" placeholder="votre e-mail" aria-label="Votre e-mail" required>')}<span class="l">.</span>
        <span class="lum" aria-live="polite"></span>
        <textarea name="message" aria-label="Votre message" placeholder="${F.fr("Dites-m'en un peu plus : vos envies, le nombre d'invités, vos questions…")}"></textarea>
        <label class="accord"><input type="checkbox" name="accord"><span>J’accepte que mes données soient utilisées pour me répondre, comme expliqué dans la <a href="../../confidentialite.html">politique de confidentialité</a>.</span></label>
        <p class="erreur" role="alert"></p><div class="envoi"><button type="submit"><i></i><span>Envoyer</span></button></div></form>
      <ul class="directs"><li><small>Plus rapide</small><a href="${c.whatsapp_url}" target="_blank" rel="noopener">M’écrire sur WhatsApp</a></li><li><small>E-mail</small><a href="mailto:${c.email}">${c.email}</a></li><li><small>Instagram</small><a href="${c.instagram_url}" target="_blank" rel="noopener">${c.instagram_handle}</a></li><li><small>Zone</small><span>${F.t(c.zone)}</span></li></ul></section>`;
    const f = $("form"), err = $(".erreur"), env = $(".envoi"), b = $("button", env), lum = $(".lum");
    // chaque champ prend la largeur de ce qu'on y écrit
    const mesurer = (x) => { const s = $("span", x), e = x.firstElementChild; if (e.type === "date") return; s.textContent = (e.tagName === "SELECT" ? e.selectedOptions[0].textContent : e.value) || e.placeholder; };
    const bon = (e) => (e.name === "email" ? /^\S+@\S+\.\S+$/.test(e.value) : e.name === "nom" ? e.value.trim().length > 1 : !!e.value && !/à définir/.test(e.value));
    const maj = (e) => { const x = e.closest(".champ"); if (x) { mesurer(x); x.classList.toggle("oui", bon(e)); x.classList.remove("non"); } if (e.name === "accord") e.closest(".accord").classList.remove("non"); if (e.name === "date") { if (e.value) { const j = S.jour(S.depuisIso(e.value)); lum.textContent = F.fr(`Ce jour-là à Ath, la lumière est dorée de ${S.heure(j.doreeDebut)} à ${S.heure(j.coucher)}.`); } else lum.textContent = ""; } };
    f.addEventListener("input", (e) => maj(e.target)); f.addEventListener("change", (e) => maj(e.target));
    if (q.get("date") >= auj) f.date.value = q.get("date"); if (q.get("liste")) f.message.value = `Photos utiles : ${q.get("liste").toLowerCase()}.`; const fo = q.get("formule"); if (fo) { const o = [...f.type.options].find((x) => x.textContent.replace(/\s/g, " ") === F.fr(fo).replace(/\s/g, " ")); if (o) f.type.value = o.value; }
    $$(".champ").forEach((x) => maj(x.firstElementChild)); document.fonts?.ready.then(() => $$(".champ").forEach(mesurer)); b.style.setProperty("--w", "200px");
    f.addEventListener("submit", (e) => {
      e.preventDefault(); if (env.classList.contains("part") || env.classList.contains("fait")) return; const m = [f.nom, f.email].filter((x) => !bon(x)); m.forEach((x) => x.closest(".champ").classList.add("non"));
      if (m.length) { err.textContent = m.length > 1 ? "Il me manque votre nom et votre e-mail pour vous répondre." : m[0] === f.nom ? "Il me manque votre nom." : "Vérifiez votre e-mail : je vous réponds à cette adresse."; m[0].focus(); return; }
      if (!f.accord.checked) { err.textContent = "Cochez la case ci-dessus pour que je puisse vous répondre."; f.accord.closest(".accord").classList.add("non"); f.accord.focus(); return; }
      err.textContent = ""; env.classList.add("part"); b.setAttribute("aria-label", "Envoi en cours"); const t0 = $("span", b);
      setTimeout(() => F.anime({ duree: 1500, courbe: (x) => (x < 0.6 ? x * 1.1 : 0.66 + (x - 0.6) * 0.85), maj: (v) => b.style.setProperty("--p", v), fin: () => setTimeout(() => { env.classList.remove("part"); env.classList.add("fait"); t0.textContent = "Envoyé"; b.removeAttribute("aria-label"); navigator.vibrate?.(14); err.style.color = "var(--doux)"; err.textContent = "Maquette : aucun message n’est parti. Sur le vrai site, il arrivera dans ma boîte mail."; }, 160) }), F.calme ? 0 : 420);
    });
    // la barre du bas s'écarte quand le bouton Envoyer est à l'écran
    const socle = $(".socle"); new IntersectionObserver((es) => socle.classList.toggle("attend", es[es.length - 1].isIntersecting), { rootMargin: "0px 0px -10px 0px" }).observe(env);
    F.reveler(); await F.pied();
  })();
})();
