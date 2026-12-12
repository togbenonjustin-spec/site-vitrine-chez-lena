/* Navigation de secours : le logo ramène à l'accueil sans recharger. */
document.addEventListener('click', function (e) {
  var a = e.target.closest('a[href$="index.html"]');
  if (!a) return;
  var p = a.getAttribute('href');
  if (p === 'index.html' || p === './index.html') {
    e.preventDefault();
    scrollTo({ top: 0, behavior: 'smooth' });
  }
}, true);
