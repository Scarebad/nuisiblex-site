// Nuisiblex — choix des cookies (Google Consent Mode v2), version en ligne uniquement.
// Le consentement par défaut (refusé tant que le visiteur n'a pas accepté) est posé dans <head>, avant Google Tag Manager.
// Le choix est gardé 6 mois dans le navigateur, puis redemandé.
(function () {
  var CLE = 'nx_consent', DUREE = 182 * 24 * 3600 * 1000;
  var bandeau = document.querySelector('[data-bandeau-cookies]');
  function lire() {
    try { var c = JSON.parse(localStorage.getItem(CLE) || 'null'); return c && Date.now() - c.t < DUREE ? c.v : null; } catch (e) { return null; }
  }
  function appliquer(v) {
    var g = v === 'oui' ? 'granted' : 'denied';
    if (window.gtag) window.gtag('consent', 'update', { ad_storage: g, ad_user_data: g, ad_personalization: g, analytics_storage: g });
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'choix_cookies', choix: v });
  }
  function choisir(v) {
    try { localStorage.setItem(CLE, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {}
    appliquer(v);
    if (bandeau) bandeau.hidden = true;
  }
  if (bandeau) {
    if (!lire()) bandeau.hidden = false;
    bandeau.querySelectorAll('[data-cookies]').forEach(function (b) {
      b.addEventListener('click', function () { choisir(b.getAttribute('data-cookies')); });
    });
  }
  document.querySelectorAll('[data-gerer-cookies]').forEach(function (b) {
    b.addEventListener('click', function () { if (bandeau) { bandeau.hidden = false; var x = bandeau.querySelector('button'); if (x) x.focus(); } });
  });
})();
