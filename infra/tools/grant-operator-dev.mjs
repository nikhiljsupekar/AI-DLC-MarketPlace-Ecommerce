// DEV ONLY. Gives one existing account the `operator` role, because no code of the marketplace assigns it (first deployment, finding 7).
// It changes two things so they agree: the custom claim `roles` of the sign-in user (Identity Platform) and the `roles` of the account record (Firestore).
// It refuses to run against any project other than the dev project, and it needs a signed-in gcloud account that may edit both.
// Usage: node infra/tools/grant-operator-dev.mjs <account_id>      (the account_id is the uid returned by POST /v1/accounts; the account must exist and be confirmed)
// The person must sign in again afterwards to get a token with the new claim.
import { execFileSync } from 'node:child_process';

const PROJECT = 'aidlc-marketplace';
const DATABASE = 'mkt-dev';
const uid = process.argv[2];
if (!uid || !/^[0-9a-f-]{36}$/.test(uid)) {
  console.error('Usage: node infra/tools/grant-operator-dev.mjs <account_id>');
  process.exit(2);
}

const token = execFileSync('gcloud', ['auth', 'print-access-token'], { encoding: 'utf8', shell: process.platform === 'win32' }).trim();
const project = execFileSync('gcloud', ['config', 'get-value', 'project'], { encoding: 'utf8', shell: process.platform === 'win32' }).trim();
if (project !== PROJECT) {
  console.error(`The active gcloud project is "${project}", not the dev project "${PROJECT}": stopping.`);
  process.exit(2);
}
const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json', 'x-goog-user-project': PROJECT };

const docUrl = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/${DATABASE}/documents/accounts/${uid}`;
const read = await fetch(docUrl, { headers });
if (!read.ok) {
  console.error(`The account ${uid} was not found in Firestore (${read.status}).`);
  process.exit(1);
}
const doc = await read.json();
const roles = (doc.fields.roles.arrayValue.values || []).map((v) => v.stringValue);
if (doc.fields.email_verified?.booleanValue !== true) {
  console.error('The account has not confirmed its email address: stopping.');
  process.exit(1);
}
const next = [...new Set([...roles, 'operator'])];

const claim = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:update`, {
  method: 'POST',
  headers,
  body: JSON.stringify({ localId: uid, customAttributes: JSON.stringify({ roles: next }) }),
});
if (!claim.ok) {
  console.error(`Setting the claim failed (${claim.status}): ${await claim.text()}`);
  process.exit(1);
}
const patch = await fetch(`${docUrl}?updateMask.fieldPaths=roles`, {
  method: 'PATCH',
  headers,
  body: JSON.stringify({ fields: { roles: { arrayValue: { values: next.map((stringValue) => ({ stringValue })) } } } }),
});
if (!patch.ok) {
  console.error(`The claim was set but the account record was not updated (${patch.status}): ${await patch.text()}`);
  process.exit(1);
}
console.log(`Account ${uid}: roles are now ${JSON.stringify(next)}. Sign in again to get a token with them.`);
