// Nuisiblex — couche de suivi commune Google Ads + Meta Ads.
// 1. Garde la source du visiteur (utm_*, gclid, gbraid, wbraid, fbclid) pendant la visite.
// 2. Envoie au dataLayer (Google Tag Manager déjà présent sur nuisiblex.be) un événement par action qui compte :
//      clic_appel · clic_whatsapp · diagnostic_termine · envoi_formulaire
//    Chaque événement porte un event_id unique : Meta le reçoit à la fois par le pixel et par l'API de conversion
//    (via GTM côté serveur) sans le compter deux fois.
// 3. Remplit les champs cachés des formulaires avec la source, pour savoir quelle annonce a fait appeler.
// Les identifiants (conversion Google Ads, pixel Meta) se règlent dans GTM : aucun n'est écrit ici.
(function () {
  var CLES = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'fbclid'];
  var src = {};
  try { src = JSON.parse(sessionStorage.getItem('nx_source') || '{}'); } catch (e) {}
  var q = new URLSearchParams(location.search);
  CLES.forEach(function (k) { var v = q.get(k); if (v) src[k] = v.slice(0, 200); });
  if (!src.page_entree) src.page_entree = location.pathname;
  try { sessionStorage.setItem('nx_source', JSON.stringify(src)); } catch (e) {}

  window.dataLayer = window.dataLayer || [];
  function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function envoyer(nom, extra) {
    var ev = { event: nom, event_id: id(), page: location.pathname, source: src.utm_source || (src.gclid ? 'google' : src.fbclid ? 'meta' : 'direct') };
    for (var k in (extra || {})) ev[k] = extra[k];
    window.dataLayer.push(ev);
    return ev;
  }
  window.nxSuivi = { envoyer: envoyer, source: src };

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="tel:"], a[href*="wa.me/"]');
    if (!a) return;
    var emplacement = a.getAttribute('data-ou') || (a.closest('.barre-mobile') ? 'barre_mobile' : a.closest('header') ? 'entete' : 'page');
    envoyer(a.href.indexOf('tel:') === 0 ? 'clic_appel' : 'clic_whatsapp', { emplacement: emplacement });
  });

  document.querySelectorAll('form').forEach(function (f) {
    CLES.concat(['page_entree']).forEach(function (k) {
      if (!src[k]) return;
      var i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = src[k]; f.appendChild(i);
    });
    f.addEventListener('submit', function () { envoyer('envoi_formulaire', { formulaire: f.getAttribute('data-nom') || 'devis' }); });
  });
})();
