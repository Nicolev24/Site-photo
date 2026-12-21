/* ============================================================
   MON TRAVAIL — une présentation, pas une galerie.
   Trois chapitres par univers, deux photos et un texte chacun.
   Particulier et Commerce sont séparés : on ne voit que ce qui
   nous concerne.
   ============================================================ */
(function () {
  "use strict";
  const F = window.F, { $, $$ } = F;

  // sujet, titre, texte, [grande photo], [petite photo], lien vers la page du projet
  const CHAPITRES = {
    particuliers: [
      ["Mariages", "Des préparatifs à la dernière danse.", "Les émotions, les détails, les gens que vous aimez. Je vous guide sans vous figer.",
        ["images/mariages/premiere-danse-enlaces.jpg", "Les mariés enlacés pendant leur première danse, devant leurs invités", "50% 50%"], ["images/mariages/preparatifs-temoins.jpg", "Les témoins aident le marié à s'habiller", "50% 60%"], ["mariage", "Les formules mariage"]],
      ["Couples et portraits", "À deux, ou rien que vous.", "Une balade, un lieu qui vous ressemble, et du temps pour que le naturel revienne.",
        ["images/portfolio/portraits/img3.jpg", "Deux amies assises sur des marches de pierre", "50% 55%"], ["images/portfolio/portraits/img1.jpg", "Un jeune homme assis devant sa voiture bleue, dans un sous-bois", "50% 62%"], ["seance", "Les formules séance photo"]],
      ["Événements", "Ces moments qu'on ne voit pas passer.", "Vos invités, l'ambiance, les photos de groupe : je capte tout, sans déranger la fête.",
        ["images/mariages/bouquets-leves.jpg", "Les invités lèvent leurs bouquets autour des mariés", "50% 40%"], ["images/mariages/premiere-danse-tournoiement.jpg", "Une danse qui tourne, devant les invités", "60% 60%"], ["evenement", "Les formules événement"]],
    ],
    commerces: [
      ["Votre lieu", "L'ambiance, dès le premier regard.", "La lumière, le décor, les détails : ce que vos clients voient avant de venir.",
        ["images/commerces/coupe-client-tatoue.jpg", "Le barbier prépare un client dans son salon, sous des néons hexagonaux", "50% 60%"], ["images/commerces/salon-decor-vinyle.jpg", "Détail du salon : un vinyle d'Aznavour et une platine", "50% 45%"]],
      ["Vos gestes", "Votre métier, sur le vif.", "Je viens sur place, sans bloquer votre journée. Vous travaillez, je photographie.",
        ["images/commerces/rasage-coupe-chou.jpg", "Rasage au coupe-chou, en gros plan", "50% 50%"], ["images/commerces/serviette-chaude.jpg", "Le barbier pose une serviette chaude sur un client", "50% 55%"]],
      ["Vos équipes", "Au comptoir comme sur chantier.", "Réunions, chantiers, journées d'entreprise : des équipes au travail, sans mise en scène.",
        ["labo:chantier|800|959", "Un homme en gilet orange, un document à la main, sur un chantier", "50% 50%"], ["labo:casques|800|1600", "Des casques de chantier posés sur une table", "28% 50%"]],
    ],
  };

  const photo = ([src, alt, pos], classe, sizes) => `<figure class="${classe}"><div>${F.image(src, alt, { position: pos, sizes })}</div></figure>`;
  async function page() {
    const d = await F.lire("pages/travail.json"), u = F.univers(), o = d.sections.find((s) => s.type === "ouverture" && s.tab === u).data;
    $("#titre").innerHTML = F.t(o.title); delete $("#titre").dataset.decoupe; $("#titre").classList.remove("net"); $("#intro").innerHTML = F.t(o.text);
    $("#chapitres").innerHTML = CHAPITRES[u].map(([sujet, titre, texte, grande, petite, lien]) => `<section class="chapitre grille"><div class="images">${photo(grande, "grande", "(max-width: 899px) 94vw, 44vw")}${photo(petite, "petite", "(max-width: 899px) 52vw, 21vw")}</div>
      <div class="texte"><p class="num monte">${F.t(sujet)}</p><h2 class="t-l point">${F.t(titre)}</h2><p class="corps monte">${F.t(texte)}</p>${lien ? `<a class="lien monte" href="formule.html?projet=${lien[0]}"><span>${F.t(lien[1])}</span>${F.fleche}</a>` : ""}</div></section>`).join("");
    F.reveler();
  }
  (async () => {
    F.charpente(); F.ongletsUnivers($("#univers")); const c = await F.lire("contact.json");
    $("#suite").innerHTML = `${F.cta("Voir les tarifs", "tarifs.html")}<a class="lien" href="${c.instagram_url}" target="_blank" rel="noopener"><span>Plus de photos sur Instagram</span>${F.fleche}</a>`; F.magnetique($("#suite .cta"));
    await page(); F.surUnivers(page); await F.pied();
  })();
})();
