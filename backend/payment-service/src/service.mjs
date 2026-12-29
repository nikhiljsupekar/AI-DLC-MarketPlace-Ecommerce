import { createHmac, timingSafeEqual } from 'node:crypto';
import { badRequest, conflict, forbidden, notFound, unauthorized, unavailable } from './kernel/errors.mjs';
import { publishReliably } from './kernel/outbox.mjs';
import { uuidFrom } from './kernel/util.mjs';

// Payment Service algorithm (customer design): 1 start a hosted payment session and store only the provider's reference, 2 verify the signature of a confirmation,
// 3 record the outcome once per order reference, 4 refund up to the amount paid less earlier refunds, 5 publish payment-confirmed, payment-failed or refund-issued.
// Card data is never accepted, stored or logged. If the provider does not answer the outcome is unknown, it is asked again later and no second payment is taken meanwhile.
// The provider is behind the `provider` port (decision D5 is open): the confirmation is provider-neutral.
export const UNKNOWN_GIVE_UP_MINUTES = 30;

const view = (p) => {
  const body = { payment_id: p.payment_id, status: p.status === 'unknown' ? 'pending' : p.status, amount_minor: p.amount_minor, currency: p.currency, created_at: p.created_at };
  if (p.order_id) body.order_id = p.order_id;
  if (p.provider_reference) body.provider_reference = p.provider_reference;
  if (p.confirmed_at) body.confirmed_at = p.confirmed_at;
  return body;
};

export function createPaymentService(deps) {
  const { store, provider, clock, log, signingSecret } = deps;
  const now = () => clock().toISOString();

  // Step 1: ask the provider for a hosted payment session; only the provider's reference is stored.
  async function startPayment({ order_reference: reference, customer_id: customerId, amount_minor: amount, currency, return_url: returnUrl }) {
    const paymentId = reference;
    const earlier = await store.get('payments', paymentId);
    if (earlier && earlier.status === 'confirmed') throw conflict('the order is already paid');
    if (earlier && earlier.status === 'unknown') throw conflict('the outcome of the earlier payment attempt is unknown; no second payment is started');
    let session;
    try {
      session = await provider.startSession({ reference, amount_minor: amount, currency, return_url: returnUrl });
    } catch {
      await store.set('payments', paymentId, { id: paymentId, payment_id: paymentId, status: 'unknown', order_reference: reference, customer_id: customerId, amount_minor: amount, currency, refunded_minor: 0, created_at: earlier ? earlier.created_at : now() });
      log.error('payment provider did not answer; outcome unknown', { operation: 'startPayment' });
      throw unavailable('payment cannot start now; the cart is kept');
    }
    const payment = earlier || { id: paymentId, payment_id: paymentId, order_reference: reference, customer_id: customerId, amount_minor: amount, currency, refunded_minor: 0, created_at: now() };
    await store.set('payments', paymentId, { ...payment, status: 'pending', provider_reference: session.provider_reference });
    return { payment_id: paymentId, payment_status: 'pending', hosted_payment_url: session.hosted_url, expires_at: session.expires_at, total_minor: amount, currency };
  }

  // Step 2: a confirmation is accepted only with a valid signature made with the secret held in Secret Manager.
  function verifySignature(rawBody, signature) {
    if (!signature || !signingSecret) throw unauthorized();
    const expected = Buffer.from(createHmac('sha256', signingSecret).update(rawBody).digest('hex'));
    const given = Buffer.from(signature);
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw unauthorized();
  }

  // Step 3: the outcome is recorded once; a repeated event or a second event for a settled payment changes nothing.
  async function confirm({ rawBody, signature, body }) {
    verifySignature(rawBody, signature);
    const result = await store.transaction(async (tx) => {
      const payment = await tx.get('payments', body.payment_id);
      if (!payment) throw badRequest('the payment is not known', [{ field: 'payment_id', message: 'is not a payment of this service' }]);
      const seen = await tx.get('payment_events', body.event_id);
      if (seen || (payment.status !== 'pending' && payment.status !== 'unknown')) return { payment, changed: false };
      const next = { ...payment, status: body.outcome, provider_reference: body.provider_reference };
      if (body.outcome === 'confirmed') next.confirmed_at = body.occurred_at;
      tx.set('payments', payment.payment_id, next);
      tx.create('payment_events', body.event_id, { id: body.event_id, payment_id: payment.payment_id, at: now() });
      return { payment: next, changed: true };
    });
    if (result.changed) await announceOutcome(result.payment);
    return view(result.payment);
  }

  // Step 5: the events other services react to.
  const announceOutcome = (payment) => publishReliably(deps, payment.status === 'confirmed' ? 'payment-confirmed' : 'payment-failed', {
    payment_id: payment.payment_id,
    order_reference: payment.order_reference,
    customer_id: payment.customer_id,
    amount_minor: payment.amount_minor,
    currency: payment.currency,
    provider_reference: payment.provider_reference,
  });

  async function getPayment(caller, paymentId) {
    const payment = await store.get('payments', paymentId);
    if (!payment) throw notFound();
    if (payment.customer_id !== caller.id) throw forbidden();
    return view(payment);
  }

  // Step 4: a refund never exceeds the amount paid less earlier refunds; a failed provider call keeps the decision and marks the refund for repair.
  async function refund(paymentId, { amount_minor: amount, reference }) {
    const refundId = uuidFrom(`${paymentId}:${reference}`);
    const earlier = await store.get('refunds', refundId);
    if (earlier) return refundView(earlier);
    const record = await store.transaction(async (tx) => {
      const payment = await tx.get('payments', paymentId);
      if (!payment) throw notFound();
      if (payment.status !== 'confirmed') throw conflict('only a confirmed payment can be refunded');
      const left = payment.amount_minor - payment.refunded_minor;
      if (amount > left) throw conflict(`the refund exceeds the ${left} still refundable`);
      const created = { id: refundId, refund_id: refundId, payment_id: paymentId, amount_minor: amount, currency: payment.currency, provider_reference: payment.provider_reference, status: 'pending_repair', created_at: now() };
      tx.set('payments', paymentId, { ...payment, refunded_minor: payment.refunded_minor + amount });
      tx.create('refunds', refundId, created);
      return created;
    });
    return refundView(await sendRefund(record));
  }

  async function sendRefund(record) {
    try {
      await provider.refund({ provider_reference: record.provider_reference, amount_minor: record.amount_minor, reference: record.refund_id });
    } catch {
      log.error('refund failed at the provider; kept for repair', { operation: 'refund' });
      return record;
    }
    const issued = { ...record, status: 'issued', issued_at: now() };
    await store.set('refunds', record.refund_id, issued);
    await publishReliably(deps, 'refund-issued', { payment_id: record.payment_id, refund_id: record.refund_id, amount_minor: record.amount_minor, currency: record.currency });
    return issued;
  }

  const refundView = (r) => ({ refund_id: r.refund_id, payment_id: r.payment_id, amount_minor: r.amount_minor, status: r.status });

  // The order id is attached when the Ordering Service announces the order (the payment is confirmed first, the order follows).
  async function consume(event) {
    if (event.type !== 'order-placed') return false;
    const payment = await store.get('payments', event.data.payment_id);
    if (!payment) return false;
    await store.set('payments', payment.payment_id, { ...payment, order_id: event.data.order_id });
    return true;
  }

  // Scheduled: ask the provider for the outcome of payments whose outcome is unknown, and repeat refunds kept for repair.
  async function reconcile() {
    let resolved = 0;
    const unknown = await store.list('payments', { where: [['status', '==', 'unknown']], orderBy: [['created_at', 'asc'], ['id', 'asc']], limit: 100 });
    for (const payment of unknown) {
      let found;
      try {
        found = await provider.lookup(payment.order_reference);
      } catch {
        continue;
      }
      const aged = Date.parse(now()) - Date.parse(payment.created_at) >= UNKNOWN_GIVE_UP_MINUTES * 60000;
      if (!found.found && !aged) continue;
      const next = found.found ? { ...payment, status: found.outcome, provider_reference: found.provider_reference } : { ...payment, status: 'failed' };
      if (next.status === 'confirmed') next.confirmed_at = now();
      await store.set('payments', payment.payment_id, next);
      if (next.status !== 'pending') {
        await announceOutcome(next);
        resolved += 1;
      }
    }
    for (const record of await store.list('refunds', { where: [['status', '==', 'pending_repair']], orderBy: [['created_at', 'asc'], ['id', 'asc']], limit: 100 })) {
      if ((await sendRefund(record)).status === 'issued') resolved += 1;
    }
    return resolved;
  }

  return { startPayment, confirm, getPayment, refund, consume, reconcile };
}
