// The synthetic accounts. The credential comes from the secret store named by SYNTHETIC_SECRET_ID (Secret Manager); the secret is one JSON document:
// { "identity_api_key": "...", "operator": {email, password}, "seller": {...}, "customer": {...}, "payment_signing_secret": "..." } (staging only for the last one).
// SYNTHETIC_TOKEN carries the same document for local and pipeline runs, with a ready token instead of a password: { "operator": { "token": "..." }, ... }. It is never set in Terraform.
let cached;

export async function credentials() {
  if (cached) return cached;
  if (process.env.SYNTHETIC_TOKEN) {
    cached = JSON.parse(process.env.SYNTHETIC_TOKEN);
    return cached;
  }
  const id = process.env.SYNTHETIC_SECRET_ID;
  if (!id) throw new Error('SYNTHETIC_TOKEN or SYNTHETIC_SECRET_ID must be set');
  const { SecretManagerServiceClient } = await import('@google-cloud/secret-manager');
  const [version] = await new SecretManagerServiceClient().accessSecretVersion({ name: `projects/${process.env.GCP_PROJECT_ID}/secrets/${id}/versions/latest` });
  cached = JSON.parse(version.payload.data.toString('utf8'));
  return cached;
}

// The token of one synthetic account: a ready token, or the token that the sign-in service gives for its email and password.
export async function tokenFor(role) {
  const all = await credentials();
  const account = all[role];
  if (!account) throw new Error(`the secret holds no ${role} account`);
  if (account.token) return account.token;
  const res = await fetch(`${process.env.IDENTITY_BASE_URL}/v1/accounts:signInWithPassword?key=${all.identity_api_key}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: account.email, password: account.password, returnSecureToken: true }),
  });
  if (!res.ok) throw new Error(`the synthetic ${role} could not sign in (${res.status})`);
  return (await res.json()).idToken;
}

export const settings = () => ({
  storefront: process.env.BASE_URL,
  console: process.env.CONSOLE_URL ?? process.env.BASE_URL,
  api: process.env.API_BASE_URL,
  keyword: process.env.SYNTHETIC_KEYWORD ?? 'synthetic',
  searchLimitMs: Number(process.env.SYNTHETIC_SEARCH_LIMIT_MS ?? 1000),
  backupWindowHours: Number(process.env.SYNTHETIC_BACKUP_WINDOW_HOURS ?? 24),
});
