// Helpers for driving the two web applications. Screens are found by their data-screen marker, elements by role or label.
const TOKEN_KEY = 'marketplace.token';

export const screen = (page, id) => page.locator(`[data-screen="${id}"]`);

// The applications keep the token of the signed-in person in the session storage of the browser.
export async function signIn(page, token) {
  await page.addInitScript(([key, value]) => sessionStorage.setItem(key, value), [TOKEN_KEY, token]);
}

// Opens a screen of the storefront or the console by its hash address, e.g. open(page, c.storefront, '/orders').
export async function open(page, base, route) {
  await page.goto(`${base}/#${route}`);
}

export const rows = (page, id) => screen(page, id).locator('tbody tr');

// A token with the claims the applications read (sub, roles, exp) and no signature. It carries no secret and is accepted only by the replay, whose API is the recorded fixtures.
export function unsignedToken(roles, sub = '00000000-0000-4000-8000-00000000000a') {
  const part = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  return `${part({ alg: 'none' })}.${part({ sub, roles, exp: Math.floor(Date.now() / 1000) + 3600 })}.replay`;
}
