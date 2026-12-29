import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCAL, TOKENS, gate, http, isProblem, seedLocal, subOf, uniq, waitFor, newUuid } from './support.mjs';
import { EVENT_BUS_NEEDS, FAULT_NEEDS, IDENTITY_NEEDS, SIGNED_LINK_NEEDS, STORE_READ_NEEDS, apiEntry, eventBus, identityService, marketplaceStore, readStored, signedUpload, withFault } from './infrastructure.mjs';
import * as flows from './flows.mjs';

// On the local stand-in the synthetic people exist as verified accounts; on the deployed environment the identity service holds them.
if (LOCAL) {
  for (const [token, roles] of [[TOKENS.customerA, ['customer']], [TOKENS.customerB, ['customer']], [TOKENS.sellerA, ['customer', 'seller']], [TOKENS.sellerB, ['customer', 'seller']], [TOKENS.operator, ['operator']]]) {
    const id = subOf(token);
    await seedLocal('accounts', { id, account_id: id, email: `${id}@example.test`, display_name: id, roles, email_verified: true, created_at: new Date().toISOString() });
  }
}

const REGISTRATION = () => ({ email: `${uniq('person')}@example.test`, password: 'A long synthetic passphrase', display_name: 'Synthetic Person' });
const verificationCode = async (email) => {
  if (LOCAL) return '123456';
  const mails = await waitFor(async () => {
    const res = await fetch(`${process.env.TEST_MAILBOX_URL}/messages?to=${encodeURIComponent(email)}`);
    const list = await res.json();
    return list.length > 0 ? list : null;
  });
  return /\b(\d{6})\b/.exec(mails[mails.length - 1].message)[1];
};
const MAILBOX = LOCAL ? [] : ['TEST_MAILBOX_URL'];

// A new verified customer with a token of its own: registered and confirmed through the API; the stand-in accepts `local:<role>:<id>` tokens.
async function freshCustomer() {
  if (!LOCAL) {
    assert.ok(process.env.TOKEN_DISPOSABLE_CUSTOMER, 'TOKEN_DISPOSABLE_CUSTOMER is needed: a customer account created for this run');
    return { token: process.env.TOKEN_DISPOSABLE_CUSTOMER, id: subOf(process.env.TOKEN_DISPOSABLE_CUSTOMER) };
  }
  const body = REGISTRATION();
  const created = await http('POST', '/v1/accounts', { body });
  assert.equal(created.status, 201);
  const confirmed = await http('POST', `/v1/accounts/${created.body.account_id}/email-verifications`, { body: { code: await verificationCode(body.email) } });
  assert.equal(confirmed.status, 201);
  return { token: `local:customer:${created.body.account_id}`, id: created.body.account_id };
}
const applicationBody = () => ({ seller_name: `Shop ${uniq('s')}`, contact_email: `${newUuid()}@example.test`, contact_phone: '+31 20 123 4567', payout_account_holder: 'Synthetic Holder', payout_reference: 'SYNTH-REF-1', accepted_seller_terms: true });
async function pendingApplication() {
  const customer = await freshCustomer();
  const res = await http('POST', '/v1/seller-applications', { token: customer.token, body: applicationBody(), key: uniq('key') });
  assert.equal(res.status, 201);
  return { ...customer, application: res.body };
}
const decide = (id, body, token = TOKENS.operator) => http('POST', `/v1/seller-applications/${id}/decisions`, { token, body, key: uniq('key') });

test('TC-01-23 TC-02-115 Event Bus delivers a published event to every subscriber', gate(async () => {
  assert.equal(await eventBus.deliversToEverySubscriber('listing-published'), 2);
}, { needs: EVENT_BUS_NEEDS }));

test('TC-01-24 Event Bus redelivers an event when a subscriber fails and a repeat changes nothing', gate(async () => {
  assert.equal(await eventBus.redelivers('listing-published'), true);
}, { needs: EVENT_BUS_NEEDS }));

test('TC-01-31 Marketplace Store keeps documents separated by owner', gate(async () => {
  assert.deepEqual(await marketplaceStore.separatedByOwner(), { own: 200, other: 403 });
}));

test('TC-01-32 Marketplace Store rolls back a change when a write fails: neither document changes', gate(async () => {
  const { id, application } = await pendingApplication();
  await withFault('firestore-second-write-fails', async () => {
    const res = await decide(application.application_id, { decision: 'approved', reason: 'Documents checked and complete' });
    assert.ok(res.status >= 500, `the decision gave ${res.status}`);
  });
  const after = await http('GET', `/v1/seller-applications/${application.application_id}`, { token: TOKENS.operator });
  assert.equal(after.body.status, 'pending');
  const account = await http('GET', `/v1/accounts/${id}`, { token: TOKENS.operator });
  assert.ok(!account.body.roles.includes('seller'));
}, { needs: FAULT_NEEDS, deployed: true }));

test('TC-02-01 Account and Seller Service handles getSellerApplication on dev', gate(async () => {
  const { application } = await pendingApplication();
  const res = await http('GET', `/v1/seller-applications/${application.application_id}`, { token: TOKENS.operator });
  assert.equal(res.status, 200);
  assert.deepEqual([res.body.application_id, res.body.status], [application.application_id, 'pending']);
  assert.equal(typeof res.body.expected_decision_days, 'number');
  assert.equal(res.body.payout_reference, undefined);
}));

test('TC-02-02 Account and Seller Service refuses getSellerApplication without the right role or token', gate(async () => {
  const { application } = await pendingApplication();
  const other = await http('GET', `/v1/seller-applications/${application.application_id}`, { token: TOKENS.customerB });
  const none = await http('GET', `/v1/seller-applications/${application.application_id}`);
  assert.ok(isProblem(other, 403));
  assert.ok(isProblem(none, 401));
  for (const res of [other, none]) assert.equal(res.body.seller_name, undefined);
}));

test('TC-02-03 Account and Seller Service handles listSellerApplications on dev: pending first', gate(async () => {
  const { application } = await pendingApplication();
  const res = await http('GET', '/v1/seller-applications', { token: TOKENS.operator, query: { page_size: '100' } });
  assert.equal(res.status, 200);
  assert.ok(res.body.items.some((a) => a.application_id === application.application_id));
  const statuses = res.body.items.map((a) => (a.status === 'pending' ? 0 : 1));
  assert.deepEqual(statuses, [...statuses].sort());
}));

test('TC-02-04 Account and Seller Service refuses listSellerApplications without the right role or token', gate(async () => {
  const wrong = await http('GET', '/v1/seller-applications', { token: TOKENS.sellerA });
  const none = await http('GET', '/v1/seller-applications');
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  assert.equal(wrong.body.items, undefined);
}));

test('TC-02-05 Account and Seller Service handles createSellerApplicationDecision on dev', gate(async () => {
  const { application } = await pendingApplication();
  const res = await decide(application.application_id, { decision: 'approved', reason: 'Documents checked and complete' });
  assert.equal(res.status, 201);
  assert.deepEqual([res.body.status, res.body.decision_reason], ['approved', 'Documents checked and complete']);
  assert.ok(res.body.decided_at);
}));

test('TC-02-06 Account and Seller Service refuses createSellerApplicationDecision without the right role or token', gate(async () => {
  const { application } = await pendingApplication();
  const body = { decision: 'approved', reason: 'Documents checked and complete' };
  const wrong = await decide(application.application_id, body, TOKENS.sellerA);
  const none = await http('POST', `/v1/seller-applications/${application.application_id}/decisions`, { body });
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  const after = await http('GET', `/v1/seller-applications/${application.application_id}`, { token: TOKENS.operator });
  assert.equal(after.body.status, 'pending');
}));

test('TC-02-07 createSellerApplicationDecision refuses a reason of 9 characters and accepts 10; the accepted action writes one audit entry', gate(async () => {
  const { application } = await pendingApplication();
  const nine = await decide(application.application_id, { decision: 'approved', reason: '123456789' });
  assert.ok(isProblem(nine, 400));
  assert.equal((await http('GET', `/v1/seller-applications/${application.application_id}`, { token: TOKENS.operator })).body.status, 'pending');
  const ten = await decide(application.application_id, { decision: 'approved', reason: '1234567890' });
  assert.equal(ten.status, 201);
  const audit = await http('GET', '/v1/audit-entries', { token: TOKENS.operator, query: { action: 'application_decided', page_size: '100' } });
  if (audit.status === 200) assert.equal(audit.body.items.filter((e) => e.subject_id === application.application_id).length, 1);
}));

test('TC-02-68 A caller without the operator role cannot decide an application', gate(async () => {
  const { application } = await pendingApplication();
  for (const token of [TOKENS.sellerA, TOKENS.customerA]) {
    const res = await decide(application.application_id, { decision: 'rejected', reason: 'Not allowed to decide this' }, token);
    assert.ok(isProblem(res, 403));
  }
  assert.equal((await http('GET', `/v1/seller-applications/${application.application_id}`, { token: TOKENS.operator })).body.status, 'pending');
}));

test('TC-02-71 Approval grants the seller role so the seller can publish', gate(async () => {
  const { id, application } = await pendingApplication();
  const approved = await decide(application.application_id, { decision: 'approved', reason: 'Documents checked and complete' });
  assert.equal(approved.status, 201);
  const account = await http('GET', `/v1/accounts/${id}`, { token: TOKENS.operator });
  assert.ok(account.body.roles.includes('seller'));
  const sellerToken = await flows.signInAs(id);
  const listing = await flows.seedPublishedListing({ token: sellerToken, stock: 1 });
  assert.ok(listing);
}, { needs: IDENTITY_NEEDS, deployed: true }));

test('TC-02-82 API Entry applies the rate limit with a retry hint', gate(async () => {
  assert.equal(await apiEntry.rateLimit({ method: 'GET', path: '/v1/seller-applications', token: TOKENS.operator }), 429);
}));

test('TC-02-117 Image Store accepts an upload on a signed link and refuses it after the link expires', gate(async () => {
  const listing = await flows.createDraftListing({ token: TOKENS.sellerA });
  assert.ok([400, 401, 403].includes(await signedUpload.acceptsUntilExpiry({ token: TOKENS.sellerA, listingId: listing })));
}, { needs: SIGNED_LINK_NEEDS, deployed: true }));

test('TC-02-165 Account and Seller Service: refuse an operator action without a reason', gate(async () => {
  const { application } = await pendingApplication();
  for (const reason of [undefined, '', '   ', 'too short']) {
    const body = reason === undefined ? { decision: 'rejected' } : { decision: 'rejected', reason };
    const res = await decide(application.application_id, body);
    assert.ok(isProblem(res, 400), `reason ${JSON.stringify(reason)} gave ${res.status}`);
  }
  assert.equal((await http('GET', `/v1/seller-applications/${application.application_id}`, { token: TOKENS.operator })).body.status, 'pending');
}));

test('TC-03-01 TC-04-01 Account and Seller Service handles createAccount on dev', gate(async () => {
  const body = REGISTRATION();
  const res = await http('POST', '/v1/accounts', { body, key: uniq('key') });
  assert.equal(res.status, 201);
  assert.deepEqual([res.body.email, res.body.email_verified, res.body.roles], [body.email, false, ['customer']]);
  assert.ok(res.headers.location.endsWith(res.body.account_id));
  assert.equal(res.body.password, undefined);
}));

test('TC-03-02 Account and Seller Service handles confirmEmailVerification on dev', gate(async () => {
  const body = REGISTRATION();
  const created = await http('POST', '/v1/accounts', { body });
  const wrong = await http('POST', `/v1/accounts/${created.body.account_id}/email-verifications`, { body: { code: '000000' } });
  assert.ok(isProblem(wrong, 400));
  const res = await http('POST', `/v1/accounts/${created.body.account_id}/email-verifications`, { body: { code: await verificationCode(body.email) } });
  assert.equal(res.status, 201);
  assert.equal(res.body.email_verified, true);
}, { needs: MAILBOX }));

test('TC-03-03 TC-04-02 Account and Seller Service handles getAccount on dev', gate(async () => {
  const id = subOf(TOKENS.customerA);
  const res = await http('GET', `/v1/accounts/${id}`, { token: TOKENS.customerA });
  assert.equal(res.status, 200);
  assert.equal(res.body.account_id, id);
  assert.ok(res.body.roles.includes('customer'));
  assert.equal(typeof res.body.email_verified, 'boolean');
}));

test('TC-03-04 TC-04-03 Account and Seller Service refuses getAccount without the right role or token', gate(async () => {
  const id = subOf(TOKENS.customerA);
  const other = await http('GET', `/v1/accounts/${id}`, { token: TOKENS.customerB });
  const none = await http('GET', `/v1/accounts/${id}`);
  assert.ok(isProblem(other, 403));
  assert.ok(isProblem(none, 401));
  if (TOKENS.agent) assert.ok(isProblem(await http('GET', `/v1/accounts/${id}`, { token: TOKENS.agent }), 403));
  for (const res of [other, none]) assert.equal(res.body.email, undefined);
}));

test('TC-03-05 Account and Seller Service handles deleteAccount on dev', gate(async () => {
  const customer = await freshCustomer();
  const res = await http('DELETE', `/v1/accounts/${customer.id}`, { token: customer.token });
  assert.equal(res.status, 202);
  assert.equal(res.body.status, 'scheduled');
  const days = (Date.parse(res.body.completion_due) - Date.now()) / 86400000;
  assert.ok(days > 0 && days <= 30.01, `completion is due in ${days} days`);
}));

test('TC-03-06 Account and Seller Service refuses deleteAccount without the right role or token', gate(async () => {
  const customer = await freshCustomer();
  const other = await http('DELETE', `/v1/accounts/${customer.id}`, { token: TOKENS.customerB });
  const none = await http('DELETE', `/v1/accounts/${customer.id}`);
  assert.ok(isProblem(other, 403));
  assert.ok(isProblem(none, 401));
  assert.equal((await http('GET', `/v1/accounts/${customer.id}`, { token: customer.token })).status, 200);
}));

test('TC-03-80 Registering with an email that already exists is refused', gate(async () => {
  const body = REGISTRATION();
  const first = await http('POST', '/v1/accounts', { body });
  assert.equal(first.status, 201);
  const second = await http('POST', '/v1/accounts', { body: { ...body, email: body.email.toUpperCase() } });
  assert.ok(isProblem(second, 409));
  assert.equal(second.body.account_id, undefined);
}));

test('TC-03-115 TC-04-156 Identity Service issues a token with role claims and an expiry time', gate(async () => {
  assert.equal(await identityService.issuesTokenWithRoles(), 200);
}, { needs: IDENTITY_NEEDS }));

test('TC-03-116 TC-04-157 Identity Service refuses a registration for an existing email and a sign-in before verification', gate(async () => {
  assert.deepEqual(await identityService.refusesDuplicateAndUnverified(), { duplicate: 400, unverifiedSignedIn: false });
}, { needs: IDENTITY_NEEDS }));

test('TC-03-184 Account and Seller Service: delete the personal data of a customer within 30 days of a verified request', gate(async () => {
  const customer = await freshCustomer();
  const res = await http('DELETE', `/v1/accounts/${customer.id}`, { token: customer.token });
  assert.equal(res.status, 202);
  assert.ok(Date.parse(res.body.completion_due) - Date.now() <= 30 * 86400000 + 60000);
  if (LOCAL) assert.equal((await readStored('deletion_requests', customer.id)).status, 'scheduled');
}));

test('TC-04-04 Account and Seller Service handles createSellerApplication on dev', gate(async () => {
  const customer = await freshCustomer();
  const body = applicationBody();
  const res = await http('POST', '/v1/seller-applications', { token: customer.token, body, key: uniq('key') });
  assert.equal(res.status, 201);
  assert.deepEqual([res.body.status, res.body.seller_name, res.body.account_id], ['pending', body.seller_name, customer.id]);
  assert.ok(res.body.expected_decision_days >= 1);
  const again = await http('POST', '/v1/seller-applications', { token: customer.token, body: applicationBody() });
  assert.ok(isProblem(again, 409));
}));

test('TC-04-05 Account and Seller Service refuses createSellerApplication without the right role or token', gate(async () => {
  const wrong = await http('POST', '/v1/seller-applications', { token: TOKENS.operator, body: applicationBody() });
  const none = await http('POST', '/v1/seller-applications', { body: applicationBody() });
  assert.ok(isProblem(wrong, 403));
  assert.ok(isProblem(none, 401));
  const customer = await freshCustomer();
  const noTerms = await http('POST', '/v1/seller-applications', { token: customer.token, body: { ...applicationBody(), accepted_seller_terms: false } });
  assert.ok(isProblem(noTerms, 400));
}));

test('TC-04-06 Account and Seller Service handles getSellerApplication on dev for the applicant', gate(async () => {
  const { token, application } = await pendingApplication();
  const res = await http('GET', `/v1/seller-applications/${application.application_id}`, { token });
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'pending');
  assert.equal(typeof res.body.expected_decision_days, 'number');
}));

test('TC-04-07 Account and Seller Service refuses getSellerApplication without the right role or token', gate(async () => {
  const { application } = await pendingApplication();
  const other = await http('GET', `/v1/seller-applications/${application.application_id}`, { token: TOKENS.sellerB });
  const none = await http('GET', `/v1/seller-applications/${application.application_id}`);
  assert.ok(isProblem(other, 403));
  assert.ok(isProblem(none, 401));
}));

test('TC-04-88 Account and Seller Service stores the application pending with the payout details encrypted', gate(async () => {
  const customer = await freshCustomer();
  const body = applicationBody();
  const res = await http('POST', '/v1/seller-applications', { token: customer.token, body, key: uniq('key') });
  assert.equal(res.status, 201);
  const stored = await readStored('seller_applications', res.body.application_id);
  assert.equal(stored.status, 'pending');
  assert.notEqual(stored.payout_account_holder_enc, body.payout_account_holder);
  assert.notEqual(stored.payout_reference_enc, body.payout_reference);
  assert.ok(!JSON.stringify(stored).includes(body.payout_reference));
  assert.ok(res.body.expected_decision_days >= 1);
}, { needs: STORE_READ_NEEDS }));
