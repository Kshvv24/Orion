/**
 * Orion Auth Guard  (js/auth-guard.js)
 *
 * Include this as the FIRST <script> in every protected page's <head>.
 * It runs synchronously before the page renders, so unauthenticated users
 * are redirected instantly with no flash of content.
 *
 * Usage:
 *   <script src="js/auth-guard.js"></script>
 */
(function () {
  try {
    var token = localStorage.getItem('acadly-access-token');
    if (!token) {
      var page = window.location.pathname.split('/').pop() || 'dashboard_v2.html';
      window.location.replace('Login.html?next=' + encodeURIComponent(page));
    }
  } catch (e) {
    // localStorage unavailable (e.g. private mode) — let the page load
  }
})();
