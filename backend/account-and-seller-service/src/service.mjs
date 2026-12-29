import { createHash } from 'node:crypto';
import { AlreadyExists, badRequest, conflict, forbidden, notFound, unavailable } from './kernel/errors.mjs';
import { publishReliably } from './kernel/outbox.mjs';
import { addDays } from './kernel/util.mjs';

// Account and Seller Service algorithm (seller design): 1 an application is checked and stored pending with the payout details encrypted, the expected approval time is returned,
// 2 a decision needs an operator and a reason of at least 10 characters and moves the application from pending only once, 3 on approval the seller role is granted and
// an application-decided event is published, 4 a verified deletion request removes or anonymises the personal data within 30 days and keeps an audit record that it was done.
// Failure handling: on a store error the change is rolled back; a decision is never half applied. The audit entry of an operator decision is written first (NFR-16).
// Assumptions (questions for the Product Manager): the expected approval time is EXPECTED_DECISION_DAYS (Q-4), a verification code has 6 digits and lives 24 hours.
const MAX_CODE_ATTEMPTS = 5;
const CODE_HOURS = 24;
export const DELETION_DAYS = 30;

const hashCode = (accountId, code) => createHash('sha256').update(`${accountId}:${code}`).digest('hex');
const accountView = (a) => ({ account_id: a.account_id, email: a.email, display_name: a.display_name, roles: a.roles, email_verified: a.email_verified, created_at: a.created_at });
const applicationView = (a) => {
  const body = { application_id: a.application_id, account_id: a.account_id, seller_name: a.seller_name, contact_email: a.contact_email, status: a.status, expected_decision_days: a.expected_decision_days, submitted_at: a.submitted_at };
  if (a.decision_reason) body.decision_reason = a.decision_reason;
  if (a.decided_at) body.decided_at = a.decided_at;
  return body;
};

export function createAccountService(deps) {
  const { store, identity, mailer, cipher, audit, clock, makeId, randomCode, config } = deps;
  const now = () => clock().toISOString();
  const operatorOr = (caller, ownerId) => {
    if (caller.id !== ownerId && !caller.roles.includes('operator')) throw forbidden();
  };

  // Registration: one account per email address; the verification code is sent to that address and the account cannot sign in before it is confirmed.
  async function createAccount({ email, password, display_name: displayName }) {
    const normalized = email.trim().toLowerCase();
    const accountId = makeId('acc');
    try {
      await store.create('emails', normalized, { id: normalized, account_id: accountId });
    } catch (err) {
      if (err instanceof AlreadyExists) throw conflict('an account with this email address already exists');
      throw err;
    }
    const code = randomCode();
    const account = {
      id: accountId, account_id: accountId, email: normalized, display_name: displayName, roles: ['customer'], email_verified: false, created_at: now(),
      verification: { hash: hashCode(accountId, code), expires_at: new Date(clock().getTime() + CODE_HOURS * 3600000).toISOString(), attempts: 0 },
    };
    try {
      await identity.createUser({ uid: accountId, email: normalized, password, displayName });
      await store.create('accounts', accountId, account);
      await mailer.send({ to: normalized, subject: 'Confirm your email address', message: `Your verification code is ${code}. It is valid for ${CODE_HOURS} hours.` });
    } catch {
      await rollbackRegistration(accountId, normalized);
      throw unavailable('the registration could not be completed; nothing was kept, retry later');
    }
    return accountView(account);
  }

  // A failed registration leaves nothing behind: the store documents and the identity user are removed (each removal is attempted).
  async function rollbackRegistration(accountId, normalized) {
    for (const undo of [() => store.delete('accounts', accountId), () => store.delete('emails', normalized), () => identity.deleteUser(accountId)]) {
      try {
        await undo();
      } catch {
        deps.log.error('registration rollback step failed', { operation: 'createAccount' });
      }
    }
  }

  async function confirmEmailVerification(accountId, code) {
    const account = await store.get('accounts', accountId);
    if (!account) throw notFound();
    if (account.email_verified) return accountView(account);
    const { verification } = account;
    if (verification.attempts >= MAX_CODE_ATTEMPTS || clock().toISOString() > verification.expires_at) throw badRequest('the verification code is no longer valid', [{ field: 'code', message: 'has expired or was tried too often' }]);
    if (hashCode(accountId, code) !== verification.hash) {
      await store.set('accounts', accountId, { ...account, verification: { ...verification, attempts: verification.attempts + 1 } });
      throw badRequest('the verification code is wrong', [{ field: 'code', message: 'does not match the code sent to the email address' }]);
    }
    await identity.markVerified(accountId);
    await identity.setRoles(accountId, account.roles);
    const verified = { ...account, email_verified: true };
    delete verified.verification;
    await store.set('accounts', accountId, verified);
    return accountView(verified);
  }

  // Sign-in is refused until the email address is verified; the token carries the roles of the account.
  async function signInDecision(uid) {
    const account = await store.get('accounts', uid);
    if (!account || !account.email_verified) return { allow: false, reason: 'the email address is not verified' };
    return { allow: true, sessionClaims: { roles: account.roles } };
  }

  async function getAccount(caller, accountId) {
    operatorOr(caller, accountId);
    const account = await store.get('accounts', accountId);
    if (!account) throw notFound();
    return accountView(account);
  }

  // Step 4: a deletion request is accepted now and carried out by the scheduled run within 30 days; the audit record of the deletion is kept.
  async function requestDeletion(caller, accountId) {
    operatorOr(caller, accountId);
    const account = await store.get('accounts', accountId);
    if (!account) throw notFound();
    const due = addDays(clock(), DELETION_DAYS).toISOString();
    try {
      await store.create('deletion_requests', accountId, { id: accountId, account_id: accountId, requested_at: now(), completion_due: due, status: 'scheduled' });
    } catch (err) {
      if (!(err instanceof AlreadyExists)) throw err;
      return { status: 'scheduled', completion_due: (await store.get('deletion_requests', accountId)).completion_due };
    }
    return { status: 'scheduled', completion_due: due };
  }

  async function processDeletions() {
    const pending = await store.list('deletion_requests', { where: [['status', '==', 'scheduled']], orderBy: [['requested_at', 'asc'], ['id', 'asc']], limit: 100 });
    for (const request of pending) {
      const account = await store.get('accounts', request.account_id);
      await store.set('accounts', request.account_id, { ...account, email: `deleted-${request.account_id}@deleted.invalid`, display_name: 'Deleted account', roles: [], email_verified: false });
      await store.delete('emails', account.email);
      for (const application of await store.list('seller_applications', { where: [['account_id', '==', request.account_id]], orderBy: [['id', 'asc']] })) {
        const { contact_phone: phone, payout_account_holder_enc: holder, payout_reference_enc: reference, ...kept } = application;
        await store.set('seller_applications', application.id, { ...kept, seller_name: 'Deleted', contact_email: `deleted-${request.account_id}@deleted.invalid` });
      }
      await identity.deleteUser(request.account_id);
      await store.set('deletion_requests', request.account_id, { ...request, status: 'completed', completed_at: now() });
      await store.set('deletion_records', request.account_id, { id: request.account_id, account_id: request.account_id, completed_at: now(), within_days: DELETION_DAYS });
    }
    return pending.length;
  }

  // Step 1: the application is stored pending with the payout details encrypted and the expected approval time is returned.
  async function createSellerApplication(caller, body) {
    if (body.accepted_seller_terms !== true) throw badRequest('the seller terms must be accepted', [{ field: 'accepted_seller_terms', message: 'the seller terms must be accepted' }]);
    const account = await store.get('accounts', caller.id);
    if (!account || !account.email_verified) throw forbidden();
    const open = await store.list('seller_applications', { where: [['account_id', '==', caller.id], ['status_open', '==', true]], orderBy: [['id', 'asc']], limit: 1 });
    if (open.length > 0) throw conflict('the account already has a pending or approved application');
    const applicationId = makeId('app');
    const application = {
      id: applicationId, application_id: applicationId, account_id: caller.id, seller_name: body.seller_name, contact_email: body.contact_email,
      payout_account_holder_enc: await cipher.encrypt(body.payout_account_holder), payout_reference_enc: await cipher.encrypt(body.payout_reference),
      status: 'pending', status_open: true, status_rank: 0, expected_decision_days: config.expectedDecisionDays, submitted_at: now(),
    };
    if (body.contact_phone !== undefined) application.contact_phone = body.contact_phone;
    await store.create('seller_applications', applicationId, application);
    return applicationView(application);
  }

  async function getSellerApplication(caller, applicationId) {
    const application = await store.get('seller_applications', applicationId);
    if (!application) throw notFound();
    operatorOr(caller, application.account_id);
    return applicationView(application);
  }

  function applicationQuery(query) {
    const where = [];
    if (query.status) where.push(['status', '==', query.status]);
    return { where, orderBy: [['status_rank', 'asc'], ['submitted_at', 'asc'], ['id', 'asc']] };
  }

  // Steps 2 and 3: the audit entry is written first; then the application leaves pending once and an approval grants the seller role in the same transaction.
  async function decide(caller, applicationId, { decision, reason }) {
    const application = await store.get('seller_applications', applicationId);
    if (!application) throw notFound();
    if (application.status !== 'pending') throw conflict('the application was already decided');
    await audit.record({ action: 'application_decided', subject_id: applicationId, operator_id: caller.id, reason });
    let grantedRoles = null;
    const decided = await store.transaction(async (tx) => {
      const current = await tx.get('seller_applications', applicationId);
      if (current.status !== 'pending') throw conflict('the application was already decided');
      const next = { ...current, status: decision, status_open: decision === 'approved', status_rank: 1, decision_reason: reason, decided_at: now() };
      tx.set('seller_applications', applicationId, next);
      if (decision === 'approved') {
        const account = await tx.get('accounts', current.account_id);
        grantedRoles = [...new Set([...account.roles, 'seller'])];
        tx.set('accounts', current.account_id, { ...account, roles: grantedRoles });
      }
      return next;
    });
    if (grantedRoles) await identity.setRoles(decided.account_id, grantedRoles);
    await publishReliably(deps, 'application-decided', { application_id: applicationId, account_id: decided.account_id, decision, reason, operator_id: caller.id });
    return applicationView(decided);
  }

  async function contactOf(accountId) {
    const account = await store.get('accounts', accountId);
    if (!account) throw notFound();
    return { email: account.email, display_name: account.display_name };
  }

  return { createAccount, confirmEmailVerification, signInDecision, getAccount, requestDeletion, processDeletions, createSellerApplication, getSellerApplication, applicationQuery, decide, applicationView, contactOf };
}
