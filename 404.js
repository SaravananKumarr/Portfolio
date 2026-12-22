// Redirect to the portfolio root and show its built-in "Route not found" screen
(function () {
  var parts = location.pathname.split('/').filter(Boolean);
  var base = location.hostname.endsWith('github.io') && parts.length ? '/' + parts[0] + '/' : '/';
  location.replace(base + '#lost');
})();
