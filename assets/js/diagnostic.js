// Nuisiblex — « Votre problème en 20 secondes ».
// 3 questions à boutons, puis un message WhatsApp pré-rempli et l'appel. Aucune promesse de prix ni de délai.
(function () {
  var TEL = '32491878648';
  document.querySelectorAll('[data-diag]').forEach(function (bloc) {
    var etapes = bloc.querySelectorAll('.diag-etape');
    var rep = {};
    var barre = bloc.querySelector('.diag-progres i');
    function aller(n) {
      etapes.forEach(function (e, i) { e.hidden = i !== n; });
      if (barre) barre.style.width = Math.round((n / (etapes.length - 1)) * 100) + '%';
      var compte = bloc.querySelector('.diag-compte'); if (compte) compte.textContent = n < etapes.length - 1 ? 'Question ' + (n + 1) + ' sur ' + (etapes.length - 1) : 'C\'est noté';
    }
    bloc.querySelectorAll('.diag-choix button').forEach(function (b) {
      b.addEventListener('click', function () {
        var etape = b.closest('.diag-etape');
        rep[etape.getAttribute('data-cle')] = b.getAttribute('data-valeur') || b.textContent.trim();
        etape.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        var n = Array.prototype.indexOf.call(etapes, etape);
        setTimeout(function () { if (n + 1 === etapes.length - 1) finir(); aller(n + 1); }, 180);
      });
    });
    var commune = bloc.querySelector('[data-commune]');
    function finir() {
      if (commune && commune.value.trim()) rep.commune = commune.value.trim().slice(0, 60);
      var resume = [rep.nuisible, rep.lieu, rep.commune].filter(Boolean).join(' · ');
      var r = bloc.querySelector('.diag-resume'); if (r) r.textContent = resume;
      var msg = 'Bonjour Nuisiblex, ' + (rep.nuisible ? 'j\'ai un problème de ' + rep.nuisible.toLowerCase() : 'j\'ai un problème de nuisibles') +
        (rep.lieu ? ' (' + rep.lieu.toLowerCase() + ')' : '') + (rep.commune ? ' à ' + rep.commune : '') +
        (rep.depuis ? ', ' + rep.depuis.toLowerCase() : '') + '. Je vous envoie une photo.';
      var wa = bloc.querySelector('[data-wa]'); if (wa) wa.href = 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(msg);
      var cache = bloc.querySelector('input[name="diagnostic"]'); if (cache) cache.value = resume;
      if (window.nxSuivi) window.nxSuivi.envoyer('diagnostic_termine', { nuisible: rep.nuisible || '', lieu: rep.lieu || '' });
    }
    bloc.querySelectorAll('[data-retour]').forEach(function (b) { b.addEventListener('click', function () { rep = {}; aller(0); }); });
    if (commune) commune.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); var s = commune.closest('.diag-etape').querySelector('.diag-suivant'); if (s) s.click(); } });
    var suivant = bloc.querySelectorAll('.diag-suivant');
    suivant.forEach(function (b) { b.addEventListener('click', function () { var etape = b.closest('.diag-etape'); var n = Array.prototype.indexOf.call(etapes, etape); if (n + 1 === etapes.length - 1) finir(); aller(n + 1); }); });
    aller(0);
  });
})();
