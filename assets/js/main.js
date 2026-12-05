// Nuisiblex — maquette. Menu, vidéos en boucle visibles seulement à l'écran, apparitions, formulaire inactif.
(function () {
  var capture = /capture/.test(location.search);
  var reduit = capture || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (capture) document.documentElement.classList.add('capture');
  if (/propal/.test(location.search)) document.documentElement.classList.add('propal');

  // Menu mobile
  var menu = document.querySelector('.menu-mobile');
  document.querySelectorAll('[data-menu]').forEach(function (b) {
    b.addEventListener('click', function () {
      var ouvrir = b.getAttribute('data-menu') === 'ouvrir';
      menu.classList.toggle('ouvert', ouvrir);
      document.body.style.overflow = ouvrir ? 'hidden' : '';
    });
  });
  if (menu) menu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { menu.classList.remove('ouvert'); document.body.style.overflow = ''; });
  });

  // Vidéos : boucles muettes lancées quand elles arrivent à l'écran (modèle Cutlab : muted loop playsinline).
  // Badr 01/12 : elles doivent démarrer sur téléphone, même avec « Réduire les animations » (iPhone).
  var videos = Array.prototype.slice.call(document.querySelectorAll('video'));
  function prete(v) {
    v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    if (!v.getAttribute('src') && v.getAttribute('data-src')) { v.src = v.getAttribute('data-src'); v.load(); }
  }
  function lire(v) { prete(v); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function visible(v) { var r = v.getBoundingClientRect(); return r.bottom > 0 && r.top < (window.innerHeight || 800) && r.width > 0; }
  if (capture) { videos.forEach(prete); }
  else if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) { if (e.isIntersecting) lire(e.target); else if (!e.target.paused) e.target.pause(); });
    }, { rootMargin: '200px 0px', threshold: 0.1 });
    videos.forEach(function (v) { io.observe(v); });
  } else { videos.forEach(lire); }
  // iPhone en mode économie d'énergie : la lecture automatique est bloquée jusqu'au premier geste.
  ['touchstart', 'click', 'scroll'].forEach(function (ev) {
    window.addEventListener(ev, function () { videos.forEach(function (v) { if (v.paused && visible(v)) lire(v); }); }, { passive: true });
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) videos.forEach(function (v) { if (v.paused && visible(v)) lire(v); }); });

  // Apparitions au défilement
  var apps = document.querySelectorAll('.app');
  if ('IntersectionObserver' in window && !reduit) {
    var io2 = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vu'); io2.unobserve(e.target); } });
    }, { threshold: 0.12 });
    apps.forEach(function (el) { io2.observe(el); });
  } else { apps.forEach(function (el) { el.classList.add('vu'); }); }

  // Formulaire de la maquette : aucun envoi
  document.querySelectorAll('form[data-maquette]').forEach(function (f) {
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var ok = f.querySelector('.ok'); if (ok) ok.style.display = 'block';
    });
  });

  // Formulaire en ligne (version Hostinger) : envoi à /envoyer.php, sans quitter la page
  document.querySelectorAll('form[data-envoi]').forEach(function (f) {
    f.addEventListener('submit', function (ev) {
      if (!window.fetch || !window.FormData) return; // sans JavaScript moderne : envoi classique, puis page /merci/
      ev.preventDefault();
      var bouton = f.querySelector('[type="submit"]'), ok = f.querySelector('.ok'), err = f.querySelector('.erreur');
      if (bouton) bouton.disabled = true;
      if (ok) ok.style.display = 'none'; if (err) err.style.display = 'none';
      fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error('refus'); }); })
        .then(function () {
          if (ok) ok.style.display = 'block'; f.reset();
          if (window.nxSuivi) window.nxSuivi.envoyer('envoi_formulaire', { formulaire: f.getAttribute('data-nom') || 'devis' });
        })
        .catch(function () { if (err) err.style.display = 'block'; })
        .then(function () { if (bouton) bouton.disabled = false; });
    });
  });

  // Année du pied de page
  var an = document.querySelector('[data-annee]'); if (an) an.textContent = new Date().getFullYear();
})();
