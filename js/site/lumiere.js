/* ============================================================
   LA LUMIÈRE D'ATH — où est le soleil, là, maintenant (ou à la
   date de votre mariage) ? Calcul fait dans la page, sans aucun
   service extérieur. Précision : une à deux minutes.
   ============================================================ */
(function () {
  "use strict";
  const LAT = 50.6296, LON = 3.7773, FUSEAU = "Europe/Brussels";
  const R = Math.PI / 180, J = 86400000, J2000 = Date.UTC(2000, 0, 1, 12);
  const E = 23.4397 * R;

  function astre(ms) {
    const d = (ms - J2000) / J;
    const m = (357.5291 + 0.98560028 * d) * R;
    const l = m + (1.9148 * Math.sin(m) + 0.02 * Math.sin(2 * m) + 0.0003 * Math.sin(3 * m) + 102.9372 + 180) * R;
    return { m, l, dec: Math.asin(Math.sin(E) * Math.sin(l)), ra: Math.atan2(Math.sin(l) * Math.cos(E), Math.cos(l)), d };
  }
  /** Hauteur du soleil au-dessus de l'horizon, en degrés. */
  function hauteur(ms) {
    const { dec, ra, d } = astre(ms), st = (280.16 + 360.9856235 * d) * R + LON * R, h = st - ra;
    return Math.asin(Math.sin(LAT * R) * Math.sin(dec) + Math.cos(LAT * R) * Math.cos(dec) * Math.cos(h)) / R;
  }
  /** Midi solaire du jour civil (à Ath) qui contient ms. */
  function midi(ms) {
    const p = parties(ms); let t = Date.UTC(p.a, p.m - 1, p.j, 12) - LON * 240000;
    for (let i = 0; i < 3; i++) { const a = hauteur(t - 60000), b = hauteur(t + 60000), c = hauteur(t); t += 60000 * (a - b) / (2 * (a - 2 * c + b)) * 1; }
    return t;
  }
  function parties(ms) {
    const o = {}; new Intl.DateTimeFormat("fr-BE", { timeZone: FUSEAU, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(ms).forEach((p) => (o[p.type] = +p.value));
    return { a: o.year, m: o.month, j: o.day, h: o.hour, mn: o.minute };
  }
  /** Heure à laquelle le soleil passe par une hauteur donnée, avant (-1) ou après (+1) midi. null s'il n'y passe pas. */
  function passage(ms, deg, sens) {
    const m = midi(ms); let a = m, b = m + sens * 12 * 3600000;
    if (hauteur(a) < deg || hauteur(b) > deg) return null;
    for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (hauteur(c) > deg) a = c; else b = c; }
    return (a + b) / 2;
  }
  const HORIZON = -0.833, DOREE = 6, BLEUE = -6;
  /** Les moments de lumière d'un jour. */
  function jour(ms) {
    return {
      midi: midi(ms), lever: passage(ms, HORIZON, -1), coucher: passage(ms, HORIZON, 1),
      doreeMatinFin: passage(ms, DOREE, -1), doreeDebut: passage(ms, DOREE, 1), nuit: passage(ms, BLEUE, 1), aube: passage(ms, BLEUE, -1),
      zenith: hauteur(midi(ms)),
    };
  }
  const etat = (deg) => (deg > DOREE ? "plein jour" : deg > HORIZON ? "heure dorée" : deg > BLEUE ? "heure bleue" : "nuit");
  const heure = (ms, sep = " h ") => { const p = parties(ms); return `${p.h}${sep}${String(p.mn).padStart(2, "0")}`; };
  const date = (ms, o = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) => new Intl.DateTimeFormat("fr-BE", { timeZone: FUSEAU, ...o }).format(ms);
  /** « 2027-06-12 » -> un instant au milieu de cette journée à Ath */
  const depuisIso = (iso) => { const [a, m, j] = iso.split("-").map(Number); return Date.UTC(a, m - 1, j, 11); };

  window.Lumiere = { hauteur, jour, etat, heure, date, depuisIso, parties, maintenant: () => ({ ms: Date.now(), deg: hauteur(Date.now()), etat: etat(hauteur(Date.now())) }) };
})();
