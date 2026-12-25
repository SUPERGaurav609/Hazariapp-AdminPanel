const SESSION_KEY = 'meri-hajri-admin-session';

export function getTokenExpiry(token) {
  try {
    const payloadPart = token.split('.')[1];
    const normalized = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(window.atob(normalized));
    return Number(payload.exp || 0) * 1000;
  } catch {
    return 0;
  }
}

function tokenIsExpired(token) {
  const expiresAt = getTokenExpiry(token);
  return !expiresAt || expiresAt <= Date.now();
}

export function readAdminSession() {
  try {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (!saved) return null;
    const session = JSON.parse(saved);
    if (!session?.token || !session?.admin || tokenIsExpired(session.token)) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function saveAdminSession(session) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearAdminSession() {
  sessionStorage.removeItem(SESSION_KEY);
}
