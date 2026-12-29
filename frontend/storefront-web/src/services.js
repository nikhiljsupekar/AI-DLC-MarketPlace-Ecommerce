import { UserError, createRequester } from './shared/api-core.js';
import { createSession } from './shared/session.js';
import { createApi } from './api.js';

// Sign-in through Identity Platform (REST, email and password): the answer carries the token that every API call sends.
export function createIdentity({ baseUrl, apiKey, fetchImpl }) {
  return {
    async signIn(email, password) {
      let res;
      try {
        res = await fetchImpl(`${baseUrl}/v1/accounts:signInWithPassword?key=${apiKey}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) });
      } catch {
        throw new UserError('The sign-in service could not be reached. Try again.');
      }
      if (!res.ok) throw new UserError('The email address or the password is not right, or the email address is not confirmed yet.');
      return (await res.json()).idToken;
    },
  };
}

// The configuration of the environment: written at container start into window.__CONFIG__ (docker-entrypoint.sh), with the build settings as fallback.
export function readConfig(win, env) {
  const runtime = win.__CONFIG__ || {};
  return {
    apiBaseUrl: runtime.apiBaseUrl || env.VITE_API_BASE_URL,
    identityBaseUrl: runtime.identityBaseUrl || env.VITE_IDENTITY_BASE_URL,
    identityApiKey: runtime.identityApiKey || env.VITE_IDENTITY_API_KEY,
    signInUrl: runtime.signInUrl || env.VITE_SIGN_IN_URL,
    currency: runtime.currency || env.VITE_CURRENCY || 'INR',
  };
}

export function buildServices(win, env) {
  const config = readConfig(win, env);
  const session = createSession(win.sessionStorage, () => Date.now());
  const request = createRequester({ baseUrl: config.apiBaseUrl, getToken: () => session.token, fetchImpl: (...args) => win.fetch(...args), newKey: () => win.crypto.randomUUID() });
  return {
    config,
    session,
    storage: win.sessionStorage,
    api: createApi(request),
    identity: createIdentity({ baseUrl: config.identityBaseUrl, apiKey: config.identityApiKey, fetchImpl: (...args) => win.fetch(...args) }),
    navigate: (url) => win.location.assign(url),
    origin: win.location.origin,
  };
}
