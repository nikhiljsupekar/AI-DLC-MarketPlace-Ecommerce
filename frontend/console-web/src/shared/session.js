// The session: the token of the signed-in person and the role read from its claims. The token lives in session storage only.
const KEY = 'marketplace.token';

export function decodeClaims(token) {
  try {
    return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    return null;
  }
}

export function createSession(storage, now) {
  return {
    get token() {
      return storage.getItem(KEY);
    },
    set(token) {
      storage.setItem(KEY, token);
    },
    clear() {
      storage.removeItem(KEY);
    },
    // Claims of a token that is present and not expired; anything else is no session.
    claims() {
      const claims = decodeClaims(storage.getItem(KEY) || '');
      return claims && claims.exp * 1000 > now() ? claims : null;
    },
    roles() {
      const claims = this.claims();
      return claims && Array.isArray(claims.roles) ? claims.roles : [];
    },
  };
}

// The sign-in screen hands a token to the console in the address fragment (#token=...): take it into the session and remove it from the address.
export function takeTokenFromFragment(location, history, session) {
  const match = /(?:^|[#&])token=([^&]+)/.exec(location.hash);
  if (!match) return false;
  session.set(decodeURIComponent(match[1]));
  history.replaceState(null, '', location.pathname + location.search);
  return true;
}
