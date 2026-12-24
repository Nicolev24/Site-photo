/* CONTACT — une petite question à la fois : quoi, quelle formule, quand, où répondre. On touche, ça avance.
   Le message part directement par e-mail (service FormSubmit, sans compte), vers l'adresse de content/contact.json.
   Si l'envoi échoue, on propose un e-mail déjà rempli. Projets, durées et prix : content/tarifs.json.
   Adresses qui préremplissent (on saute alors les questions déjà répondues) : ?formule=  ?date=AAAA-MM-JJ  ?liste=  ?message= */
(function () {
  "use strict";
  const F = window.F, { $, $$ } = F, S = window.Lumiere, q = new URLSearchParams(location.search), ENVOI = "https://formsubmit.co/ajax/";
  const espaces = (t) => String(t).replace(/\s+/g, " ").trim(), pareil = (a, b) => espaces(F.fr(a)).toLowerCase() === espaces(F.fr(b)).toLowerCase();
  const court = (n) => n.replace(/^(Formule|Séance|Événement) /, "").replace(/^./, (x) => x.toUpperCase());

  (async () => {
    F.charpente(); const [t, c, pg] = await Promise.all([F.lire("tarifs.json"), F.lire("contact.json"), F.lire("pages/contact.json")]), u = F.univers(), p = S.parties(Date.now()), auj = `${p.a}-${String(p.m).padStart(2, "0")}-${String(p.j).padStart(2, "0")}`;
    const projets = [...t.projets.filter((x) => x.univers === u), ...t.projets.filter((x) => x.univers !== u)];
    const etat = { projet: null, formule: null, conseil: false, sansDate: false };   // les réponses
    const touche = (nom, detail, prix, attr) => `<button class="rep" type="button" aria-pressed="false" ${attr}><b>${F.t(nom)}</b>${detail ? `<small>${F.t(detail)}</small>` : ""}${prix ? `<em>${F.t(prix)}</em>` : ""}</button>`;
    const etape = (id, titre, corps) => `<section class="etape" data-e="${id}" aria-labelledby="q-${id}" hidden><h2 id="q-${id}" tabindex="-1">${F.t(titre)}</h2>${corps}</section>`;
    $("#contact-page").innerHTML = `<section class="c-tete grille"><h1 class="t-xl point" id="titre">${F.t(pg.titre)}</h1>
      <form class="questions-c" novalidate>
        <div class="fil-c"><button class="retour" type="button" hidden><span aria-hidden="true">←</span> Retour</button><p class="ou" aria-live="polite"></p><div class="pas-c" aria-hidden="true"></div></div>
        <ul class="deja" aria-label="Vos réponses, à toucher pour les changer"></ul>
        ${etape("quoi", "De quoi avez-vous besoin ?", `<div class="reps">${projets.map((x) => touche(x.nom, x.pourqui, "", `data-projet="${F.h(x.id)}"`)).join("")}</div>`)}
        ${etape("formule", "Quelle formule vous tente ?", `<div class="reps" id="formules"></div>`)}
        ${etape("quand", "C'est pour quand ?", `<div class="cases"><label class="case"><span>Date</span><input type="date" name="date" min="${auj}"></label><label class="case"><span>Ville <i>(facultatif)</i></span><input name="lieu" autocomplete="address-level2" enterkeyhint="next"></label></div><p class="lum" aria-live="polite"></p><div class="suite"><button class="aller" type="submit">Continuer</button><button class="passer" type="button">Je ne sais pas encore</button></div>`)}
        ${etape("reponse", "Où puis-je vous répondre ?", `<div class="cases"><label class="case"><span>Votre prénom</span><input name="nom" autocomplete="given-name" required></label><label class="case"><span>E-mail ou téléphone</span><input name="joindre" autocomplete="email" autocapitalize="off" spellcheck="false" required></label><label class="case large"><span>Un mot de plus <i>(facultatif)</i></span><textarea name="message" rows="3"></textarea></label></div>
        <input class="piege" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
        <label class="accord"><input type="checkbox" name="accord"><span>J’accepte que mes données soient utilisées pour me répondre, comme expliqué dans la <a href="${F.lien("confidentialite")}">politique de confidentialité</a>.</span></label>
        <p class="erreur" role="alert"></p><div class="envoi"><button type="submit"><i></i><span>Envoyer</span></button></div><p class="merci" role="status"></p>`)}</form>
      <ul class="directs">${c.whatsapp_url ? `<li><small>Plus rapide</small><a href="${F.h(c.whatsapp_url)}" target="_blank" rel="noopener">M’écrire sur WhatsApp</a></li>` : ""}<li><small>E-mail</small><a href="mailto:${F.h(c.email)}">${F.h(c.email)}</a></li><li><small>Instagram</small><a href="${F.h(c.instagram_url)}" target="_blank" rel="noopener">${F.h(c.instagram_handle)}</a></li><li><small>Zone</small><span>${F.t(c.zone)}</span></li></ul></section>`;
    const f = $("form"), err = $(".erreur"), merci = $(".merci"), env = $(".envoi"), b = $("button", env), lum = $(".lum"), retour = $(".retour"), deja = $(".deja"); let ici = "quoi", attente = 0;

    /* ---------- Les étapes : un site web n'a ni formule ni date ---------- */
    const suite = () => ["quoi", ...(etat.projet && !etat.projet.formules.length ? [] : ["formule", "quand"]), "reponse"];
    const dateFr = () => f.date.value.split("-").reverse().join("/");
    const reponses = () => [["quoi", etat.projet?.nom], ["formule", etat.formule ? court(etat.formule.nom) : etat.conseil ? "Formule à choisir ensemble" : ""], ["quand", f.date.value ? dateFr() : etat.sansDate ? "Date à définir" : ""]].filter(([e, v]) => v && suite().includes(e));
    const marquer = () => { $$("[data-projet]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.projet === etat.projet?.id)); $$("#formules .rep").forEach((x) => x.setAttribute("aria-pressed", x.dataset.formule === "?" ? etat.conseil : etat.projet?.formules[x.dataset.formule] === etat.formule)); };
    const formules = () => { const l = etat.projet?.formules || []; $("#formules").innerHTML = l.map((x, k) => touche(court(x.nom), x.duree, x.prix, `data-formule="${k}"`)).join("") + touche("Je ne sais pas encore", "On choisit ensemble", "", 'data-formule="?"'); };
    function aller(e, { doux = true } = {}) {
      clearTimeout(attente); attente = 0; const l = suite(), k = l.indexOf(e), avant = l.indexOf(ici) > k; ici = e;
      $$(".etape").forEach((x) => (x.hidden = x.dataset.e !== e)); retour.hidden = k === 0; marquer(); err.textContent = "";
      $(".ou").textContent = `Question ${k + 1} sur ${l.length}`; $(".pas-c").innerHTML = l.map((_, i) => `<i class="${i <= k ? "oui" : ""}"></i>`).join("");
      deja.innerHTML = reponses().filter(([x]) => l.indexOf(x) < k).map(([x, v]) => `<li><button type="button" data-vers="${x}" aria-label="${F.h(`Changer : ${v}`)}">${F.t(v)}</button></li>`).join("");
      if (!doux) return; const s = $(`.etape[data-e="${e}"]`), titre = $("h2", s); titre.focus({ preventScroll: true });
      const y = f.getBoundingClientRect().top; if (y < 70 || y > (innerWidth < 900 ? 90 : innerHeight * 0.6)) scrollTo({ top: scrollY + y - 80, behavior: F.calme ? "auto" : "smooth" });
      if (!F.calme) [titre, ...$$(".rep, .case, .suite, .accord, .envoi", s)].forEach((x, i) => x.animate([{ opacity: 0, transform: `translateX(${avant ? -26 : 26}px)`, filter: "blur(6px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 460, delay: i * 36, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }));
    }
    const suivant = () => { const l = suite(); aller(l[Math.min(l.indexOf(ici) + 1, l.length - 1)]); };
    const choisi = () => { marquer(); navigator.vibrate?.(8); clearTimeout(attente); attente = setTimeout(suivant, F.calme ? 0 : 240); };   // on voit sa réponse se remplir, puis ça avance
    const prendre = (x) => { if (etat.projet !== x) { etat.projet = x; etat.formule = null; etat.conseil = false; formules(); } };
    f.addEventListener("click", (e) => {
      const x = e.target.closest("button"); if (!x || x.disabled) return;
      if (x.dataset.projet) { prendre(t.projets.find((y) => y.id === x.dataset.projet)); choisi(); }
      else if (x.dataset.formule) { etat.conseil = x.dataset.formule === "?"; etat.formule = etat.conseil ? null : etat.projet.formules[x.dataset.formule]; choisi(); }
      else if (x.dataset.vers) aller(x.dataset.vers);
      else if (x === retour) { const l = suite(); aller(l[Math.max(0, l.indexOf(ici) - 1)]); }
      else if (x.classList.contains("passer")) { f.date.value = ""; lumiere(); etat.sansDate = true; suivant(); }
    });
    const lumiere = () => { if (f.date.value >= auj && etat.projet?.univers !== "commerces") { const j = S.jour(S.depuisIso(f.date.value)); lum.textContent = F.fr(`Ce jour-là à Ath, la lumière est dorée de ${S.heure(j.doreeDebut)} à ${S.heure(j.coucher)}.`); } else lum.textContent = ""; };
    f.addEventListener("input", (e) => { e.target.closest(".case, .accord")?.classList.remove("non"); if (e.target.name === "date") { etat.sansDate = false; lumiere(); } });

    // on arrive depuis une formule, une date ou une liste de photos : ces questions sont déjà répondues
    if (/^\d{4}-\d\d-\d\d$/.test(q.get("date")) && q.get("date") >= auj) f.date.value = q.get("date");
    const mots = [q.get("liste") ? `Photos utiles : ${q.get("liste").toLowerCase().slice(0, 300)}.` : "", (q.get("message") || "").slice(0, 600)], fo = espaces(q.get("formule") || "").slice(0, 80);
    if (fo) {
      const x = t.projets.flatMap((y) => [[y, null], ...y.formules.map((z) => [y, z])]).find(([y, z]) => (z ? pareil(`${y.titre} : ${z.nom}`, fo) || pareil(z.nom, fo) : pareil(y.nom, fo) || pareil(y.titre, fo) || (!y.formules.length && /^site web/i.test(fo))));   // « Mariage : Cérémonie » ou « Cérémonie » (anciens liens)
      if (x) { prendre(x[0]); etat.formule = x[1]; } else mots.unshift(`Formule : ${fo}.`);
    } else if (q.get("liste")) prendre(t.projets.find((x) => x.liste) || null);
    f.message.value = mots.filter(Boolean).join("\n"); b.style.setProperty("--w", "200px"); lumiere();
    const faites = { quoi: !!etat.projet, formule: !!etat.formule, quand: !!f.date.value }; aller(suite().find((e) => !faites[e]), { doux: false });

    async function envoyer(d) {
      if (F.apercu) throw new Error("aperçu de l'admin : rien n'est envoyé");
      const stop = new AbortController(), id = setTimeout(() => stop.abort(), 25000);
      try {
        const res = await fetch(ENVOI + encodeURIComponent(c.email), { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(d), signal: stop.signal });
        const rep = await res.json().catch(() => ({})); if (!res.ok || String(rep.success) !== "true") throw new Error(rep.message || "envoi refusé");
      } finally { clearTimeout(id); }
    }
    const mail = (v) => /^\S+@\S+\.\S+$/.test(v), tel = (v) => /^[+\d][\d\s./()-]+$/.test(v) && v.replace(/\D/g, "").length >= 9;
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); if (ici === "quand") { if (f.date.value && f.date.value < auj) { f.date.closest(".case").classList.add("non"); lum.textContent = "Cette date est déjà passée."; f.date.focus(); return; } etat.sansDate = !f.date.value; suivant(); return; }
      if (ici !== "reponse" || env.classList.contains("part") || env.classList.contains("fait")) return;
      const nom = f.nom.value.trim(), joindre = f.joindre.value.trim(), manque = [nom.length > 1 ? null : f.nom, mail(joindre) || tel(joindre) ? null : f.joindre].filter(Boolean); manque.forEach((x) => x.closest(".case").classList.add("non"));
      if (manque.length) { err.textContent = manque.length > 1 ? "Il me manque votre prénom, et un e-mail ou un numéro pour vous répondre." : manque[0] === f.nom ? "Il me manque votre prénom." : "Vérifiez votre e-mail ou votre numéro : c'est là que je vous réponds."; manque[0].focus(); return; }
      if (!f.accord.checked) { err.textContent = "Cochez la case ci-dessus pour que je puisse vous répondre."; f.accord.closest(".accord").classList.add("non"); f.accord.focus(); return; }
      const x = etat.projet, z = etat.formule, sujet = z ? `${x.nom} : ${court(z.nom)}` : x.nom, avecDate = suite().includes("quand"), quand = avecDate && f.date.value ? dateFr() : "";
      const d = { Prénom: nom, [mail(joindre) ? "Email" : "Téléphone"]: joindre, Projet: x.nom, "Formule souhaitée": z ? `${z.nom} (${z.prix})` : x.formules.length ? "À choisir ensemble" : "Sur devis", ...(avecDate ? { "Date envisagée": quand || "Pas encore fixée", Lieu: f.lieu.value.trim() || "Pas précisé" } : {}), Univers: x.univers === "commerces" ? "Commerce" : "Particulier", Message: f.message.value.trim() || "(pas de message)", _subject: `Nouvelle demande via le site : ${sujet}${quand ? `, le ${quand}` : ""}`, ...(mail(joindre) ? { _replyto: joindre } : {}), _template: "table", _captcha: "false", _honey: f._honey.value };
      err.textContent = ""; env.classList.add("part"); b.setAttribute("aria-label", "Envoi en cours"); const mot = $("span", b); let av = 0;
      // la barre avance pendant l'envoi, et ne finit que quand le message est vraiment parti
      const stop = F.anime({ duree: 9000, delai: 380, courbe: F.c.sortie, maj: (v) => b.style.setProperty("--p", (av = v * 0.9).toFixed(3)) }), t0 = performance.now();
      try {
        await envoyer(d); await new Promise((ok) => setTimeout(ok, Math.max(0, 1100 - (performance.now() - t0)))); stop(); const de = av;
        F.anime({ duree: 420, courbe: F.c.traverse, maj: (v) => b.style.setProperty("--p", F.mix(de, 1, v)), fin: () => setTimeout(() => {
          env.classList.remove("part"); env.classList.add("fait"); mot.textContent = "Envoyé"; b.removeAttribute("aria-label"); navigator.vibrate?.(14);
          merci.textContent = F.fr(`Merci ${nom.split(" ")[0]} ! ${pg.merci}`); [...f.elements].forEach((y) => (y.disabled = true));
        }, 160) });
      } catch (y) {
        console.warn("Envoi du formulaire :", y.message); stop(); env.classList.remove("part"); b.style.setProperty("--p", 0); b.removeAttribute("aria-label");
        const corps = Object.entries(d).filter(([k]) => k[0] !== "_").map(([k, v]) => `${k} : ${v}`).join("\n");
        err.innerHTML = `Le message n’a pas pu partir. <a href="mailto:${F.h(c.email)}?subject=${encodeURIComponent(d._subject)}&amp;body=${encodeURIComponent(corps)}">Envoyez-le par e-mail</a>, il est déjà rempli${c.whatsapp_url ? `, ou <a href="${F.h(c.whatsapp_url)}" target="_blank" rel="noopener">écrivez-moi sur WhatsApp</a>` : ""}.`;
      }
    });
    // la barre du bas s'écarte tant que les questions sont à l'écran, pour ne jamais cacher une réponse
    const socle = $(".socle"); new IntersectionObserver((es) => socle?.classList.toggle("attend", es[es.length - 1].isIntersecting), { rootMargin: "-30% 0px -12% 0px" }).observe(f);
    F.surUnivers(async () => { const e = $("#titre"); e.textContent = F.fr((await F.lire("pages/contact.json")).titre); delete e.dataset.decoupe; F.reveler(); });
    F.reveler(); await F.pied();
  })();
})();
