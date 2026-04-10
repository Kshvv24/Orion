/**
 * Orion Auth Module  (js/auth.js)
 * Provides login-session helpers shared across all pages.
 * Include this script BEFORE any page-level auth checks.
 */
(function (window) {
  const ACCESS_KEY  = 'acadly-access-token';
  const REFRESH_KEY = 'acadly-refresh-token';
  const USER_KEY    = 'acadly-user';
  const AUTH_FLAG   = 'acadly-authenticated';

  /* ── Token helpers ── */
  function getAccessToken() {
    try { return localStorage.getItem(ACCESS_KEY) || null; } catch { return null; }
  }

  function isAuthenticated() {
    return !!getAccessToken();
  }

  function getUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  /* ── Session ── */
  function setSession(payload) {
    if (!payload) return;
    try {
      if (payload.access_token)  localStorage.setItem(ACCESS_KEY,  payload.access_token);
      if (payload.refresh_token) localStorage.setItem(REFRESH_KEY, payload.refresh_token);
      if (payload.user) {
        localStorage.setItem(USER_KEY, JSON.stringify(payload.user));
        localStorage.setItem('acadly-user-id', String(payload.user.id || ''));
      }
      localStorage.setItem(AUTH_FLAG, 'true');
    } catch {}
  }

  function clearSession() {
    try {
      [ACCESS_KEY, REFRESH_KEY, USER_KEY, AUTH_FLAG, 'acadly-user-id']
        .forEach(k => localStorage.removeItem(k));
    } catch {}
  }

  /* ── Logout ── */
  function logout(redirectTo = 'Login.html') {
    clearSession();
    window.location.href = redirectTo;
  }

  /* ── Auth-guarded fetch ── */
  async function authFetch(url, options = {}) {
    const headers = new Headers(options.headers || {});
    const token = getAccessToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
    const response = await fetch(url, { ...options, headers });
    if (response.status === 401 || response.status === 403) {
      clearSession();
      window.location.href = 'Login.html?next=' +
        encodeURIComponent(window.location.pathname.split('/').pop() || 'dashboard_v2.html');
    }
    return response;
  }

  /* ── requireAuth ──
   * Call at the top of any protected page.
   * If not logged in → redirects to Login.html?next=<current-page>
   * If logged in     → returns true immediately (page continues loading)
   */
  function requireAuth() {
    if (isAuthenticated()) return true;
    const page = window.location.pathname.split('/').pop() || 'dashboard_v2.html';
    window.location.replace('Login.html?next=' + encodeURIComponent(page));
    return false;
  }

  /* ── Public API ── */
  window.AcadlyAuth = {
    isAuthenticated,
    getAccessToken,
    getUser,
    setSession,
    clearSession,
    logout,
    authFetch,
    requireAuth,
  };

})(window);
