import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPorts, createHandler, sixDigitCode } from '../../src/handler.mjs';
import { createAuditPort, createEmailChannel, createIdentityPort, createKmsCipher } from '../../src/ports.mjs';
import { DELETION_DAYS } from '../../src/service.mjs';
import { ApiError } from '../../src/kernel/errors.mjs';
import { INTERNAL, MISSING, NOW, SUB, UUID_FORM, WHO, call, memoryRuntime, problemFields, uid } from './support.mjs';

const SAMPLE = { email: 'Ada@Example.test', password: 'A long sample passphrase', display_name: 'Ada' };
const APPLICATION = { seller_name: 'Ada Lamps', contact_email: 'ada@example.test', contact_phone: '+31 20 123 4567', payout_account_holder: 'Ada Lovelace', payout_reference: 'REF-123456', accepted_seller_terms: true };

function rig() {
  const state = { identityDown: false, mailDown: false, auditDown: false, users: new Map(), mails: [], audits: [], deleted: [] };
  const ports = {
    identity: {
      createUser: async (u) => { if (state.identityDown) throw new Error('identity down'); state.users.set(u.uid, u); },
      markVerified: async (uid) => { state.users.get(uid).verified = true; },
      setRoles: async (uid, roles) => { state.claims = { ...state.claims, [uid]: roles }; },
      deleteUser: async (uid) => { if (state.deleteDown) throw new Error('delete failed'); state.deleted.push(uid); state.users.delete(uid); },
    },
    mailer: { send: async (m) => { if (state.mailDown) throw new Error('mail down'); state.mails.push(m); } },
    cipher: { encrypt: async (text) => `enc:${Buffer.from(text).toString('hex')}` },
  };
  const audit = { record: async (entry) => { if (state.auditDown) throw new ApiError(503, 'A dependency is unavailable; retry later', {}); state.audits.push(entry); } };
  const runtime = memoryRuntime({ env: { EXPECTED_DECISION_DAYS: '3' }, audit, randomCode: () => '123456' });
  return { runtime, state, ...createHandler(runtime, ports) };
}
const register = (app, body = SAMPLE, key) => call(app, 'POST', '/v1/accounts', { body, key });
async function verifiedCustomer(r, who = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', over = {}) {
  const account = { id: who, account_id: who, email: `${who}@example.test`, display_name: who, roles: ['customer'], email_verified: true, created_at: NOW.toISOString(), ...over };
  await r.runtime.store.set('accounts', who, account);
  return account;
}
const apply = (app, who = WHO.customerA, body = APPLICATION) => call(app, 'POST', '/v1/seller-applications', { who, body });
const decide = (app, id, decision = 'approved', reason = 'Documents checked and complete', who = WHO.operator) => call(app, 'POST', `/v1/seller-applications/${id}/decisions`, { who, body: { decision, reason } });

test('TC-02-83 TC-03-102 TC-04-120 Account and Seller Service step 1: an application is checked and stored pending with the payout details encrypted and the expected approval time is returned', async () => {
  const r = rig();
  await verifiedCustomer(r);
  const res = await apply(r.app);
  assert.equal(res.status, 201);
  assert.match(res.body.application_id, UUID_FORM);
  assert.deepEqual([res.body.status, res.body.expected_decision_days, res.body.account_id, res.body.seller_name], ['pending', 3, 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'Ada Lamps']);
  assert.equal(res.body.payout_reference, undefined);
  assert.equal(res.headers.location, `/v1/seller-applications/${res.body.application_id}`);
  const stored = await r.runtime.store.get('seller_applications', res.body.application_id);
  assert.equal(stored.payout_account_holder_enc, `enc:${Buffer.from('Ada Lovelace').toString('hex')}`);
  assert.equal(stored.payout_reference_enc, `enc:${Buffer.from('REF-123456').toString('hex')}`);
  assert.equal(JSON.stringify(stored).includes('Ada Lovelace'), false);
  assert.equal((await apply(r.app)).status, 409);
  assert.equal((await apply(r.app, WHO.customerA, { ...APPLICATION, seller_name: '' })).status, 400);
  assert.equal((await apply(r.app, WHO.operator)).status, 403);
  assert.equal((await apply(r.app, {})).status, 401);
  assert.equal((await apply(r.app, WHO.customerB)).status, 403);
  const minimal = { ...APPLICATION };
  delete minimal.contact_phone;
  await verifiedCustomer(r, 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2');
  const second = await apply(r.app, WHO.customerB, minimal);
  assert.equal((await r.runtime.store.get('seller_applications', second.body.application_id)).contact_phone, undefined);
});

test('TC-02-84 TC-03-103 TC-04-121 Account and Seller Service step 2: a decision needs an operator and a reason of at least 10 characters and moves the application from pending only once', async () => {
  const r = rig();
  await verifiedCustomer(r);
  const application = (await apply(r.app)).body.application_id;
  assert.equal((await decide(r.app, application, 'approved', 'Documents checked and complete', WHO.sellerB)).status, 403);
  assert.equal((await decide(r.app, application, 'approved', 'too short')).status, 400);
  assert.equal((await r.runtime.store.get('seller_applications', application)).status, 'pending');
  assert.deepEqual(r.state.audits, []);
  const nine = await decide(r.app, application, 'approved', '123456789');
  assert.equal(nine.status, 400);
  const ten = await decide(r.app, application, 'rejected', '1234567890');
  assert.equal(ten.status, 201);
  assert.deepEqual([ten.body.status, ten.body.decision_reason, ten.body.decided_at], ['rejected', '1234567890', NOW.toISOString()]);
  assert.equal((await decide(r.app, application, 'approved')).status, 409);
  assert.equal((await r.runtime.store.get('seller_applications', application)).status, 'rejected');
  assert.equal((await decide(r.app, MISSING)).status, 404);
});

test('TC-02-85 TC-03-104 TC-04-122 Account and Seller Service step 3: on approval the seller role is granted and an application-decided event carries the decision and reason', async () => {
  const r = rig();
  await verifiedCustomer(r);
  const application = (await apply(r.app)).body.application_id;
  const res = await decide(r.app, application, 'approved', 'Documents checked and complete');
  assert.equal(res.body.status, 'approved');
  assert.deepEqual((await r.runtime.store.get('accounts', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1')).roles, ['customer', 'seller']);
  assert.deepEqual(r.state.claims['aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1'], ['customer', 'seller']);
  assert.deepEqual(r.runtime.publisher.published.map((e) => [e.type, e.data]), [['application-decided', { application_id: application, account_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', decision: 'approved', reason: 'Documents checked and complete', operator_id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1' }]]);
  assert.deepEqual(r.state.audits, [{ action: 'application_decided', subject_id: application, operator_id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', reason: 'Documents checked and complete' }]);
  await verifiedCustomer(r, 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2');
  const other = (await apply(r.app, WHO.customerB)).body.application_id;
  await decide(r.app, other, 'rejected', 'Payout details are incomplete');
  assert.deepEqual((await r.runtime.store.get('accounts', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2')).roles, ['customer']);
  assert.equal(r.state.claims && r.state.claims['aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2'], undefined);
  assert.equal(r.runtime.publisher.published[1].data.decision, 'rejected');
  assert.equal((await apply(r.app, WHO.customerB)).status, 201);
});

test('TC-02-86 TC-03-105 TC-04-123 Account and Seller Service step 4: a verified deletion request removes or anonymises the personal data within 30 days and keeps an audit record that it was done', async () => {
  const r = rig();
  await verifiedCustomer(r);
  r.state.users.set('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', { uid: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1' });
  await r.runtime.store.set('emails', `${SUB.customerA}@example.test`, { id: `${SUB.customerA}@example.test`, account_id: SUB.customerA });
  const application = (await apply(r.app)).body.application_id;
  const res = await call(r.app, 'DELETE', `/v1/accounts/${SUB.customerA}`, { who: WHO.customerA });
  assert.equal(res.status, 202);
  assert.deepEqual(res.body, { status: 'scheduled', completion_due: '2026-11-13T10:00:00.000Z' });
  assert.equal(DELETION_DAYS, 30);
  const again = await call(r.app, 'DELETE', `/v1/accounts/${SUB.customerA}`, { who: WHO.customerA });
  assert.equal(again.body.completion_due, res.body.completion_due);
  assert.equal(await r.service.processDeletions(), 1);
  const account = await r.runtime.store.get('accounts', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1');
  assert.deepEqual([account.email, account.display_name, account.roles], [`deleted-${SUB.customerA}@deleted.invalid`, 'Deleted account', []]);
  assert.equal(await r.runtime.store.get('emails', `${SUB.customerA}@example.test`), null);
  const anonymised = await r.runtime.store.get('seller_applications', application);
  assert.deepEqual([anonymised.seller_name, anonymised.contact_phone, anonymised.payout_account_holder_enc], ['Deleted', undefined, undefined]);
  assert.deepEqual(r.state.deleted, ['aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1']);
  assert.deepEqual(await r.runtime.store.get('deletion_records', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1'), { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', account_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', completed_at: NOW.toISOString(), within_days: 30 });
  assert.equal((await r.runtime.store.get('deletion_requests', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1')).status, 'completed');
  assert.equal(await r.service.processDeletions(), 0);
  assert.equal((await call(r.app, 'DELETE', `/v1/accounts/${SUB.customerB}`, { who: WHO.customerA })).status, 403);
  assert.equal((await call(r.app, 'DELETE', `/v1/accounts/${MISSING}`, { who: WHO.operator })).status, 404);
  assert.equal((await call(r.app, 'DELETE', `/v1/accounts/${SUB.customerA}`, { who: WHO.agent })).status, 403);
});

test('TC-02-87 TC-03-106 TC-04-124 Account and Seller Service failure handling: on a store error the change is rolled back and a decision is never half applied', async () => {
  const r = rig();
  await verifiedCustomer(r);
  const application = (await apply(r.app)).body.application_id;
  const transaction = r.runtime.store.transaction;
  r.runtime.store.transaction = async () => { throw new Error('store failed half way'); };
  const failed = await decide(r.app, application);
  assert.equal(failed.status, 500);
  assert.equal((await r.runtime.store.get('seller_applications', application)).status, 'pending');
  assert.deepEqual((await r.runtime.store.get('accounts', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1')).roles, ['customer']);
  assert.equal(r.runtime.publisher.published.length, 0);
  r.runtime.store.transaction = transaction;
  r.state.auditDown = true;
  const refused = await decide(r.app, application);
  assert.equal(refused.status, 503);
  assert.equal((await r.runtime.store.get('seller_applications', application)).status, 'pending');
  r.state.auditDown = false;
  assert.equal((await decide(r.app, application)).status, 201);
  await verifiedCustomer(r, 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2');
  const racing = (await apply(r.app, WHO.customerB)).body.application_id;
  const racingTransaction = r.runtime.store.transaction;
  r.runtime.store.transaction = async (fn) => {
    await r.runtime.store.set('seller_applications', racing, { ...(await r.runtime.store.get('seller_applications', racing)), status: 'approved' });
    return racingTransaction(fn);
  };
  assert.equal((await decide(r.app, racing)).status, 409);
});

test('TC-03-81 Sign-in is refused until the email address is verified', async () => {
  const r = rig();
  const created = (await register(r.app)).body;
  const refused = await call(r.app, 'POST', '/internal/v1/sign-in-checks', { headers: INTERNAL, body: { uid: created.account_id } });
  assert.deepEqual(refused.body, { allow: false, reason: 'the email address is not verified' });
  await call(r.app, 'POST', `/v1/accounts/${created.account_id}/email-verifications`, { body: { code: '123456' } });
  const allowed = await call(r.app, 'POST', '/internal/v1/sign-in-checks', { headers: INTERNAL, body: { uid: created.account_id } });
  assert.deepEqual(allowed.body, { allow: true, sessionClaims: { roles: ['customer'] } });
  assert.deepEqual((await call(r.app, 'POST', '/internal/v1/sign-in-checks', { headers: INTERNAL, body: { uid: 'unknown' } })).body.allow, false);
  assert.equal((await call(r.app, 'POST', '/internal/v1/sign-in-checks', { who: WHO.operator, body: { uid: 'x' } })).status, 401);
});

test('TC-04-87 Account and Seller Service refuses an application without acceptance of the terms and stores nothing', async () => {
  const r = rig();
  await verifiedCustomer(r);
  const res = await apply(r.app, WHO.customerA, { ...APPLICATION, accepted_seller_terms: false });
  assert.equal(res.status, 400);
  assert.deepEqual(problemFields(res), ['accepted_seller_terms']);
  assert.equal(res.headers['content-type'], 'application/problem+json');
  assert.equal(await r.runtime.store.count('seller_applications', []), 0);
  const missing = { ...APPLICATION };
  delete missing.accepted_seller_terms;
  assert.equal((await apply(r.app, WHO.customerA, missing)).status, 400);
});

test('TC-02-69 A decision is recorded only once: the second decision is refused and the first stays', async () => {
  const r = rig();
  await verifiedCustomer(r);
  const application = (await apply(r.app)).body.application_id;
  assert.equal((await decide(r.app, application, 'approved', 'Documents checked and complete')).status, 201);
  const second = await decide(r.app, application, 'rejected', 'A second opinion of the operator');
  assert.equal(second.status, 409);
  const stored = await r.runtime.store.get('seller_applications', application);
  assert.deepEqual([stored.status, stored.decision_reason], ['approved', 'Documents checked and complete']);
  assert.equal(r.state.audits.length, 1);
});

test('COV-ACC-1 registration creates an unverified customer account, sends a code and refuses a second account for the same email', async () => {
  const r = rig();
  const res = await register(r.app);
  assert.equal(res.status, 201);
  assert.deepEqual([res.body.email, res.body.roles, res.body.email_verified, res.body.display_name], ['ada@example.test', ['customer'], false, 'Ada']);
  assert.equal(res.headers.location, `/v1/accounts/${res.body.account_id}`);
  assert.equal(res.body.verification, undefined);
  assert.equal(r.state.mails.length, 1);
  assert.match(r.state.mails[0].message, /code is 123456/);
  assert.equal(r.state.mails[0].to, 'ada@example.test');
  assert.equal(r.state.users.get(res.body.account_id).password, SAMPLE.password);
  const duplicate = await register(r.app, { ...SAMPLE, email: 'ADA@example.test' });
  assert.equal(duplicate.status, 409);
  assert.equal(await r.runtime.store.count('accounts', []), 1);
  assert.equal((await register(r.app, { ...SAMPLE, password: 'short' })).status, 400);
  assert.equal((await register(r.app, { ...SAMPLE, email: 'not-an-email' })).status, 400);
  const keyed = await register(r.app, { ...SAMPLE, email: 'bo@example.test' }, 'k1');
  const replay = await register(r.app, { ...SAMPLE, email: 'bo@example.test' }, 'k1');
  assert.deepEqual(replay.body, keyed.body);
  assert.equal(r.state.mails.length, 2);
});

test('COV-ACC-2 a failed registration leaves nothing behind', async () => {
  const r = rig();
  r.state.mailDown = true;
  const res = await register(r.app);
  assert.equal(res.status, 503);
  assert.equal(await r.runtime.store.count('accounts', []), 0);
  assert.equal(await r.runtime.store.count('emails', []), 0);
  assert.equal(r.state.users.size, 0);
  r.state.mailDown = false;
  r.state.identityDown = true;
  assert.equal((await register(r.app)).status, 503);
  assert.equal(await r.runtime.store.count('emails', []), 0);
  r.state.identityDown = false;
  r.state.mailDown = true;
  r.state.deleteDown = true;
  assert.equal((await register(r.app)).status, 503);
  assert.equal(r.runtime.lines.some((l) => l.message === 'registration rollback step failed'), true);
  r.state.mailDown = false;
  r.state.deleteDown = false;
  r.runtime.store.create = async () => { throw new Error('store down'); };
  assert.equal((await register(r.app)).status, 500);
});

test('COV-ACC-3 the verification code confirms the address once, is limited to five attempts and expires after 24 hours', async () => {
  const r = rig();
  const id = (await register(r.app)).body.account_id;
  const confirm = (code) => call(r.app, 'POST', `/v1/accounts/${id}/email-verifications`, { body: { code } });
  assert.equal((await confirm('654321')).status, 400);
  assert.equal((await confirm('12ab56')).status, 400);
  const ok = await confirm('123456');
  assert.equal(ok.status, 201);
  assert.equal(ok.body.email_verified, true);
  assert.equal(r.state.users.get(id).verified, true);
  assert.deepEqual(r.state.claims[id], ['customer']);
  assert.equal((await confirm('000000')).body.email_verified, true);
  assert.equal(await r.runtime.store.get('accounts', id).then((a) => a.verification), undefined);
  assert.equal((await call(r.app, 'POST', `/v1/accounts/${MISSING}/email-verifications`, { body: { code: '123456' } })).status, 404);

  const locked = rig();
  const lockedId = (await register(locked.app)).body.account_id;
  for (let i = 0; i < 5; i += 1) await call(locked.app, 'POST', `/v1/accounts/${lockedId}/email-verifications`, { body: { code: '000000' } });
  assert.match((await call(locked.app, 'POST', `/v1/accounts/${lockedId}/email-verifications`, { body: { code: '123456' } })).body.detail, /no longer valid/);

  const late = rig();
  const lateId = (await register(late.app)).body.account_id;
  late.runtime.clock = () => new Date(NOW.getTime() + 24 * 3600000 + 1000);
  const lateRig = createHandler({ ...late.runtime, clock: late.runtime.clock }, { identity: {}, mailer: {}, cipher: {} });
  assert.equal((await call(lateRig.app, 'POST', `/v1/accounts/${lateId}/email-verifications`, { body: { code: '123456' } })).status, 400);
});

test('COV-ACC-4 an account is read by its owner or an operator only', async () => {
  const r = rig();
  await verifiedCustomer(r);
  const own = await call(r.app, 'GET', `/v1/accounts/${SUB.customerA}`, { who: WHO.customerA });
  assert.deepEqual(own.body, { account_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', email: `${SUB.customerA}@example.test`, display_name: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', roles: ['customer'], email_verified: true, created_at: NOW.toISOString() });
  assert.equal((await call(r.app, 'GET', `/v1/accounts/${SUB.customerA}`, { who: WHO.operator })).status, 200);
  assert.equal((await call(r.app, 'GET', `/v1/accounts/${SUB.customerA}`, { who: WHO.customerB })).status, 403);
  assert.equal((await call(r.app, 'GET', `/v1/accounts/${SUB.customerA}`, { who: WHO.agent })).status, 403);
  assert.equal((await call(r.app, 'GET', `/v1/accounts/${SUB.customerA}`)).status, 401);
  assert.equal((await call(r.app, 'GET', `/v1/accounts/${MISSING}`, { who: WHO.operator })).status, 404);
  const contact = await call(r.app, 'GET', `/internal/v1/accounts/${SUB.customerA}/contact`, { headers: INTERNAL });
  assert.deepEqual(contact.body, { email: `${SUB.customerA}@example.test`, display_name: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1' });
  assert.equal((await call(r.app, 'GET', `/internal/v1/accounts/${MISSING}/contact`, { headers: INTERNAL })).status, 404);
});

test('COV-ACC-5 applications: owner and operator read them, the operator lists pending first and filters by status', async () => {
  const r = rig();
  await verifiedCustomer(r);
  await verifiedCustomer(r, 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2');
  const first = (await apply(r.app)).body.application_id;
  const second = (await apply(r.app, WHO.customerB)).body.application_id;
  await decide(r.app, first, 'approved', 'Documents checked and complete');
  const list = await call(r.app, 'GET', '/v1/seller-applications', { who: WHO.operator });
  assert.deepEqual(list.body.items.map((a) => a.status), ['pending', 'approved']);
  const pending = await call(r.app, 'GET', '/v1/seller-applications', { who: WHO.operator, query: { status: 'pending', page_size: '1' } });
  assert.deepEqual(pending.body.items.map((a) => a.application_id), [second]);
  assert.equal(pending.body.next_page_token, undefined);
  const paged = await call(r.app, 'GET', '/v1/seller-applications', { who: WHO.operator, query: { page_size: '1' } });
  assert.ok(paged.body.next_page_token);
  assert.equal((await call(r.app, 'GET', '/v1/seller-applications', { who: WHO.customerA })).status, 403);
  assert.equal((await call(r.app, 'GET', `/v1/seller-applications/${first}`, { who: WHO.customerA })).status, 200);
  assert.equal((await call(r.app, 'GET', `/v1/seller-applications/${first}`, { who: WHO.operator })).status, 200);
  assert.equal((await call(r.app, 'GET', `/v1/seller-applications/${first}`, { who: WHO.customerB })).status, 403);
  assert.equal((await call(r.app, 'GET', `/v1/seller-applications/${MISSING}`, { who: WHO.operator })).status, 404);
});

test('COV-ACC-6 the cloud ports: identity, KMS cipher, email channel and audit', async () => {
  const calls = [];
  const auth = { createUser: async (u) => calls.push(['create', u]), updateUser: async (...a) => calls.push(['update', ...a]), setCustomUserClaims: async (...a) => calls.push(['claims', ...a]), deleteUser: async (uid) => calls.push(['delete', uid]) };
  const identity = createIdentityPort(auth);
  await identity.createUser({ uid: 'u1', email: 'a@x.test', password: 'long enough passphrase', displayName: 'A' });
  await identity.markVerified('u1');
  await identity.setRoles('u1', ['customer', 'seller']);
  await identity.deleteUser('u1');
  assert.deepEqual(calls, [['create', { uid: 'u1', email: 'a@x.test', password: 'long enough passphrase', displayName: 'A', emailVerified: false }], ['update', 'u1', { emailVerified: true }], ['claims', 'u1', { roles: ['customer', 'seller'] }], ['delete', 'u1']]);
  const cipher = createKmsCipher({ client: { encrypt: async ({ name, plaintext }) => [{ ciphertext: Buffer.from(`${name}|${plaintext.toString('utf8')}`) }] }, keyName: 'key-path' });
  assert.equal(Buffer.from(await cipher.encrypt('secret value'), 'base64').toString('utf8'), 'key-path|secret value');
  const posted = [];
  const channel = createEmailChannel({ fetchImpl: async (url, init) => { posted.push([url, init.body]); return { ok: true }; }, gatewayUrl: 'http://mail' });
  await channel.send({ to: 'a' });
  assert.deepEqual(posted, [['http://mail', '{"to":"a"}']]);
  await assert.rejects(createEmailChannel({ fetchImpl: async () => ({ ok: false }), gatewayUrl: 'x' }).send({}), (e) => e.status === 503);
  const audit = createAuditPort({ call: async (m, p, b) => [m, p, b] });
  assert.deepEqual(await audit.record({ a: 1 }), ['POST', '/internal/v1/audit-entries', { a: 1 }]);
  assert.match(sixDigitCode(), /^\d{6}$/);
});

test('COV-ACC-7b the dev mail sink writes the message to the log only when DEV_MAIL_TO_LOG is true and no email gateway is set', async () => {
  const written = [];
  const channel = createEmailChannel({ fetchImpl: async () => { throw new Error('must not be called'); }, gatewayUrl: '', devMailSink: (line) => written.push(JSON.parse(line)) });
  await channel.send({ to: 'a@example.test', subject: 'Confirm', message: 'Your verification code is 123456.' });
  assert.deepEqual(written, [{ severity: 'NOTICE', message: 'dev mail written to the log, not sent', to: 'a@example.test', subject: 'Confirm', text: 'Your verification code is 123456.' }]);
  const importer = async (name) => {
    if (name === 'firebase-admin/app') return { initializeApp: () => 'app' };
    if (name === 'firebase-admin/auth') return { getAuth: () => ({}) };
    return { KeyManagementServiceClient: class {} };
  };
  const original = console.log;
  const logged = [];
  console.log = (line) => logged.push(line);
  try {
    const off = await buildPorts(memoryRuntime({ env: { KMS_KEY_NAME: 'k', GCP_PROJECT_ID: 'p', EMAIL_GATEWAY_URL: 'http://mail', DEV_MAIL_TO_LOG: 'true' }, fetchImpl: async () => ({ ok: true }) }), importer);
    await off.mailer.send({ to: 'x' });
    const flagOff = await buildPorts(memoryRuntime({ env: { KMS_KEY_NAME: 'k', GCP_PROJECT_ID: 'p', DEV_MAIL_TO_LOG: 'false' }, fetchImpl: async () => ({ ok: true }) }), importer);
    await assert.doesNotReject(flagOff.mailer.send({ to: 'x' }));
    assert.deepEqual(logged, []);
    const on = await buildPorts(memoryRuntime({ env: { KMS_KEY_NAME: 'k', GCP_PROJECT_ID: 'p', DEV_MAIL_TO_LOG: 'true' }, fetchImpl: async () => ({ ok: true }) }), importer);
    await on.mailer.send({ to: 'x', subject: 's', message: 'm' });
    assert.equal(logged.length, 1);
  } finally {
    console.log = original;
  }
});

test('COV-ACC-7 the handler builds the audit port, the code generator and the production ports from the environment', async () => {
  const runtime = memoryRuntime({ env: { EXPECTED_DECISION_DAYS: '2', AUDIT_SERVICE_URL: 'http://audit', KMS_KEY_NAME: 'kms-key', EMAIL_GATEWAY_URL: 'http://mail', GCP_PROJECT_ID: 'p' }, fetchImpl: async () => ({ ok: true }), clientFor: (url) => ({ call: async () => ({ url }) }) });
  const initialised = [];
  const importer = async (name) => {
    if (name === 'firebase-admin/app') return { initializeApp: (o) => { initialised.push(o); return 'app'; } };
    if (name === 'firebase-admin/auth') return { getAuth: (app) => ({ app, createUser: async () => {} }) };
    return { KeyManagementServiceClient: class { async encrypt() { return [{ ciphertext: Buffer.from('c') }]; } } };
  };
  const ports = await buildPorts(runtime, importer);
  assert.deepEqual(initialised, [{ projectId: 'p' }]);
  assert.equal(Buffer.from(await ports.cipher.encrypt('x'), 'base64').toString('utf8'), 'c');
  const handler = createHandler(runtime, ports);
  assert.equal((await register(handler.app)).status, 201);
  assert.equal(await handler.flush(), 0);
  assert.equal(await handler.deletions(), 0);
});

test('COV-ACC-8 a store failure while accepting a deletion request is a failure, not a duplicate', async () => {
  const r = rig();
  await verifiedCustomer(r);
  r.runtime.store.create = async () => { throw new Error('store down'); };
  assert.equal((await call(r.app, 'DELETE', `/v1/accounts/${SUB.customerA}`, { who: WHO.customerA })).status, 500);
});
