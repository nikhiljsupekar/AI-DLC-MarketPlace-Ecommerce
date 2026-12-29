// DEV ONLY, one-off (2026-11-28, switch of the marketplace currency from EUR to INR): a cart keeps the currency it was created in and the services refuse to mix
// currencies, so the carts of the dev test accounts are deleted (they are created again, in INR, the next time a customer opens the cart), and the draft listing of the
// photo test gets the new currency. It refuses to run against any project other than the dev project.
import { execFileSync } from 'node:child_process';

const PROJECT = 'aidlc-marketplace';
const DATABASE = 'mkt-dev';
const DRAFT = 'af208388-38c0-42a2-b3b1-3de947ce1403';
const shell = { encoding: 'utf8', shell: process.platform === 'win32' };

const active = execFileSync('gcloud', ['config', 'get-value', 'project'], shell).trim();
if (active !== PROJECT) {
  console.error(`The active gcloud project is "${active}", not the dev project "${PROJECT}": stopping.`);
  process.exit(2);
}
const token = execFileSync('gcloud', ['auth', 'print-access-token'], shell).trim();
const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json', 'x-goog-user-project': PROJECT };
const base = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/${DATABASE}/documents`;

for (const collection of ['carts', 'customer_carts']) {
  const res = await fetch(`${base}/${collection}?pageSize=300`, { headers });
  const body = await res.json();
  for (const doc of body.documents || []) {
    await fetch(`https://firestore.googleapis.com/v1/${doc.name}`, { method: 'DELETE', headers });
  }
  console.log(`${collection}: deleted ${(body.documents || []).length}`);
}

const patch = await fetch(`${base}/listings/${DRAFT}?updateMask.fieldPaths=currency&updateMask.fieldPaths=price_minor`, {
  method: 'PATCH',
  headers,
  body: JSON.stringify({ fields: { currency: { stringValue: 'INR' }, price_minor: { integerValue: '129900' } } }),
});
console.log(patch.ok ? 'draft listing: currency INR, price 1299.00' : `draft listing not changed (${patch.status})`);
