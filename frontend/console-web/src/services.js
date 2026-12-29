import { createRequester } from './shared/api-core.js';
import { createSession } from './shared/session.js';
import { createApi } from './api.js';

// The configuration of the environment: written at container start into window.__CONFIG__ (docker-entrypoint.sh), with the build settings as fallback.
export function readConfig(win, env) {
  const runtime = win.__CONFIG__ || {};
  return {
    apiBaseUrl: runtime.apiBaseUrl || env.VITE_API_BASE_URL,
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
    // The photo goes straight to the store on the signed link: no token, the link is the permission. The link is signed with the size limit (0 to 5 MB, the limit of
    // the Catalogue Service), so the same header must be sent or the store refuses the upload with a 400 (found in a real browser, finding 13).
    upload: (url, file) => win.fetch(url, { method: 'PUT', headers: { 'content-type': file.type, 'x-goog-content-length-range': '0,5242880' }, body: file }),
    now: () => new Date(),
    signInAddress: () => `${config.signInUrl}#/sign-in?return=${encodeURIComponent(`${win.location.origin}/`)}`,
  };
}
