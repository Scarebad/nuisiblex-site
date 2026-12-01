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

  // Vidéos : source chargée et lecture seulement quand elles sont à l'écran (modèle Cutlab : muted loop playsinline)
  var videos = document.querySelectorAll('video[data-src]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.src) { v.src = v.getAttribute('data-src'); }
          if (!reduit) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        } else if (!v.paused) { v.pause(); }
      });
    }, { rootMargin: '200px 0px', threshold: 0.15 });
    videos.forEach(function (v) { io.observe(v); });
  } else {
    videos.forEach(function (v) { v.src = v.getAttribute('data-src'); });
  }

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

  // Année du pied de page
  var an = document.querySelector('[data-annee]'); if (an) an.textContent = new Date().getFullYear();
})();
