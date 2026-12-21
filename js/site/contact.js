/* CONTACT — une phrase à compléter plutôt qu'un formulaire. Le bouton devient la barre d'envoi.
   Le message part directement par e-mail (service FormSubmit, sans compte), vers l'adresse de content/contact.json.
   Si l'envoi échoue, on propose un e-mail déjà rempli.
   Adresses qui préremplissent : ?formule=  ?date=AAAA-MM-JJ  ?liste=  ?message= */
(function () {
  "use strict";
  const F = window.F, { $, $$ } = F, S = window.Lumiere, q = new URLSearchParams(location.search), ENVOI = "https://formsubmit.co/ajax/";
  const espaces = (t) => String(t).replace(/\s+/g, " ").trim();

  (async () => {
    F.charpente(); const [t, c, pg] = await Promise.all([F.lire("tarifs.json"), F.lire("contact.json"), F.lire("pages/contact.json")]), u = F.univers(), p = S.parties(Date.now()), auj = `${p.a}-${String(p.m).padStart(2, "0")}-${String(p.j).padStart(2, "0")}`;
    const choix = (v) => t.projets.filter((x) => x.univers === v).map((x) => `<optgroup label="${F.t(x.nom)}">${x.formules.length ? x.formules.map((f) => `<option>${F.t(`${x.titre} : ${f.nom}`)}</option>`).join("") : "<option>Site web (devis)</option>"}</optgroup>`).join("");
    const champ = (h) => `<span class="champ">${h}<span aria-hidden="true"></span></span>`;
    $("#contact-page").innerHTML = `<section class="c-tete grille"><h1 class="t-xl point" id="titre">${F.t(pg.titre)}</h1>
      <form class="phrase" novalidate>
        <span class="l">Bonjour Nicolas, je m’appelle</span> ${champ('<input name="nom" autocomplete="name" placeholder="votre nom" aria-label="Votre nom" required>')}<span class="l">. J’aimerais réserver</span> ${champ(`<select name="type" aria-label="Formule souhaitée"><option>une séance, à définir</option>${choix(u)}${choix(u === "commerces" ? "particuliers" : "commerces")}</select>`)} <span class="l">pour le</span> ${champ(`<input type="date" name="date" min="${auj}" aria-label="Date envisagée, facultatif">`)}<span class="l">, à</span> ${champ('<input name="lieu" placeholder="votre ville" autocomplete="address-level2" aria-label="Lieu, facultatif">')}<span class="l">. Vous pouvez me répondre à</span> ${champ('<input type="email" name="email" autocomplete="email" inputmode="email" placeholder="votre e-mail" aria-label="Votre e-mail" required>')}<span class="l">.</span>
        <span class="lum" aria-live="polite"></span>
        <textarea name="message" aria-label="Votre message" placeholder="${F.fr("Dites-m'en un peu plus : vos envies, le nombre d'invités, vos questions…")}"></textarea>
        <input class="piege" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
        <label class="accord"><input type="checkbox" name="accord"><span>J’accepte que mes données soient utilisées pour me répondre, comme expliqué dans la <a href="${F.lien("confidentialite")}">politique de confidentialité</a>.</span></label>
        <p class="erreur" role="alert"></p><div class="envoi"><button type="submit"><i></i><span>Envoyer</span></button></div><p class="merci" role="status"></p></form>
      <ul class="directs">${c.whatsapp_url ? `<li><small>Plus rapide</small><a href="${F.h(c.whatsapp_url)}" target="_blank" rel="noopener">M’écrire sur WhatsApp</a></li>` : ""}<li><small>E-mail</small><a href="mailto:${F.h(c.email)}">${F.h(c.email)}</a></li><li><small>Instagram</small><a href="${F.h(c.instagram_url)}" target="_blank" rel="noopener">${F.h(c.instagram_handle)}</a></li><li><small>Zone</small><span>${F.t(c.zone)}</span></li></ul></section>`;
    const f = $("form"), err = $(".erreur"), merci = $(".merci"), env = $(".envoi"), b = $("button", env), lum = $(".lum");
    // chaque champ prend la largeur de ce qu'on y écrit
    const mesurer = (x) => { const s = $("span", x), e = x.firstElementChild; if (e.type === "date") return; s.textContent = (e.tagName === "SELECT" ? e.selectedOptions[0].textContent : e.value) || e.placeholder; };
    const bon = (e) => (e.name === "email" ? /^\S+@\S+\.\S+$/.test(e.value.trim()) : e.name === "nom" ? e.value.trim().length > 1 : !!e.value && !/à définir/.test(e.value));
    const maj = (e) => { const x = e.closest(".champ"); if (x) { mesurer(x); x.classList.toggle("oui", bon(e)); x.classList.remove("non"); } if (e.name === "accord") e.closest(".accord").classList.remove("non"); if (e.name === "date") { if (e.value) { const j = S.jour(S.depuisIso(e.value)); lum.textContent = F.fr(`Ce jour-là à Ath, la lumière est dorée de ${S.heure(j.doreeDebut)} à ${S.heure(j.coucher)}.`); } else lum.textContent = ""; } };
    f.addEventListener("input", (e) => maj(e.target)); f.addEventListener("change", (e) => maj(e.target));

    // on arrive depuis une formule, une date ou une liste de photos : tout est déjà rempli
    if (/^\d{4}-\d\d-\d\d$/.test(q.get("date")) && q.get("date") >= auj) f.date.value = q.get("date");
    f.message.value = [q.get("liste") ? `Photos utiles : ${q.get("liste").toLowerCase().slice(0, 300)}.` : "", (q.get("message") || "").slice(0, 600)].filter(Boolean).join("\n");
    const fo = espaces(F.fr(q.get("formule") || ""));
    if (fo) {
      const o = [...f.type.options].find((x) => [espaces(x.textContent), espaces(x.textContent).split(" : ").pop()].includes(fo));   // « Mariage : Cérémonie » ou « Cérémonie » (anciens liens)
      if (o) f.type.value = o.value; else { const n = new Option(fo.slice(0, 80)); f.type.add(n, 1); f.type.value = n.value; }
    }
    $$(".champ").forEach((x) => maj(x.firstElementChild)); document.fonts?.ready.then(() => $$(".champ").forEach(mesurer)); b.style.setProperty("--w", "200px");

    async function envoyer(d) {
      if (F.apercu) throw new Error("aperçu de l'admin : rien n'est envoyé");
      const stop = new AbortController(), id = setTimeout(() => stop.abort(), 25000);
      try {
        const res = await fetch(ENVOI + encodeURIComponent(c.email), { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(d), signal: stop.signal });
        const rep = await res.json().catch(() => ({})); if (!res.ok || String(rep.success) !== "true") throw new Error(rep.message || "envoi refusé");
      } finally { clearTimeout(id); }
    }
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); if (env.classList.contains("part") || env.classList.contains("fait")) return; const m = [f.nom, f.email].filter((x) => !bon(x)); m.forEach((x) => x.closest(".champ").classList.add("non"));
      if (m.length) { err.textContent = m.length > 1 ? "Il me manque votre nom et votre e-mail pour vous répondre." : m[0] === f.nom ? "Il me manque votre nom." : "Vérifiez votre e-mail : je vous réponds à cette adresse."; m[0].focus(); return; }
      if (!f.accord.checked) { err.textContent = "Cochez la case ci-dessus pour que je puisse vous répondre."; f.accord.closest(".accord").classList.add("non"); f.accord.focus(); return; }
      const formule = bon(f.type) ? espaces(f.type.selectedOptions[0].textContent) : "À définir", quand = f.date.value ? f.date.value.split("-").reverse().join("/") : "";
      const d = { Nom: f.nom.value.trim(), Email: f.email.value.trim(), "Formule souhaitée": formule, "Date envisagée": quand || "Pas précisée", Lieu: f.lieu.value.trim() || "Pas précisé", Univers: u === "commerces" ? "Commerce" : "Particulier", Message: f.message.value.trim() || "(pas de message)", _subject: `Nouvelle demande via le site : ${formule === "À définir" ? "contact" : formule}${quand ? `, le ${quand}` : ""}`, _replyto: f.email.value.trim(), _template: "table", _captcha: "false", _honey: f._honey.value };
      err.textContent = ""; env.classList.add("part"); b.setAttribute("aria-label", "Envoi en cours"); const mot = $("span", b); let av = 0;
      // la barre avance pendant l'envoi, et ne finit que quand le message est vraiment parti
      const stop = F.anime({ duree: 9000, delai: 380, courbe: F.c.sortie, maj: (v) => b.style.setProperty("--p", (av = v * 0.9).toFixed(3)) }), t0 = performance.now();
      try {
        await envoyer(d); await new Promise((ok) => setTimeout(ok, Math.max(0, 1100 - (performance.now() - t0)))); stop(); const de = av;
        F.anime({ duree: 420, courbe: F.c.traverse, maj: (v) => b.style.setProperty("--p", F.mix(de, 1, v)), fin: () => setTimeout(() => {
          env.classList.remove("part"); env.classList.add("fait"); mot.textContent = "Envoyé"; b.removeAttribute("aria-label"); navigator.vibrate?.(14);
          const prenom = d.Nom.split(" ")[0]; merci.textContent = F.fr(`Merci ${prenom} ! ${pg.merci}`); [...f.elements].forEach((x) => (x.disabled = true));
        }, 160) });
      } catch (x) {
        console.warn("Envoi du formulaire :", x.message); stop(); env.classList.remove("part"); b.style.setProperty("--p", 0); b.removeAttribute("aria-label");
        const corps = `${d.Message}\n\n${d.Nom}\nFormule : ${formule}\nDate : ${d["Date envisagée"]}\nLieu : ${d.Lieu}`;
        err.innerHTML = `Le message n’a pas pu partir. <a href="mailto:${F.h(c.email)}?subject=${encodeURIComponent(d._subject)}&amp;body=${encodeURIComponent(corps)}">Envoyez-le par e-mail</a>, il est déjà rempli${c.whatsapp_url ? `, ou <a href="${F.h(c.whatsapp_url)}" target="_blank" rel="noopener">écrivez-moi sur WhatsApp</a>` : ""}.`;
      }
    });
    // la barre du bas s'écarte quand le bouton Envoyer est à l'écran
    const socle = $(".socle"); new IntersectionObserver((es) => socle.classList.toggle("attend", es[es.length - 1].isIntersecting), { rootMargin: "0px 0px -10px 0px" }).observe(env);
    F.surUnivers(async () => { const e = $("#titre"); e.textContent = F.fr((await F.lire("pages/contact.json")).titre); delete e.dataset.decoupe; F.reveler(); });
    F.reveler(); await F.pied();
  })();
})();
