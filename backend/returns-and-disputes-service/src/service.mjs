import { AlreadyExists, badRequest, conflict, forbidden, notFound, TxConflict } from './kernel/errors.mjs';
import { retry } from './kernel/util.mjs';
import { publishReliably } from './kernel/outbox.mjs';

// Returns and Disputes Service algorithm (customer and operator designs): 1 a request is accepted only if the order is not delivered or is within the return period (14 days, D7),
// 2 the seller answers with a reason, accept or decline, once, 3 the operator decides a dispute by refund or rejection with a reason of at least 10 characters (audit first), once,
// 4 a refund is asked of the Payment Service and its outcome is recorded, case events are published, 5 a dispute shows the order history before the decision,
// 6 and 7 are the support agent steps of a later release: they exist as service functions that no route exposes (scope guards, Q-8 open).
// Assumptions (questions for the Product Manager): a dispute is opened when a seller declines a request (no story says who opens one, A-RET-1); a request on an order with several
// sellers is answered by the first seller who answers and refunds that seller's share (A-RET-2); the agent refund limit is AGENT_REFUND_LIMIT_MINOR (default 0, Q-8).
export const RETURN_DAYS = 14;
const DAY = 86400000;

const requestView = (r) => {
  const body = { request_id: r.request_id, order_id: r.order_id, kind: r.kind, reason: r.reason, status: r.status, created_at: r.created_at };
  if (r.decision_reason) body.decision_reason = r.decision_reason;
  if (r.decided_at) body.decided_at = r.decided_at;
  return body;
};

const disputeView = (d, history) => {
  const body = { dispute_id: d.dispute_id, order_id: d.order_id, customer_id: d.customer_id, seller_id: d.seller_id, status: d.status, history, opened_at: d.opened_at };
  for (const f of ['refund_amount_minor', 'decision_reason', 'decided_at']) if (d[f] !== undefined) body[f] = d[f];
  return body;
};

export function createReturnsService(deps) {
  const { store, ordering, payments, audit, clock, makeId, log, config } = deps;
  const now = () => clock().toISOString();
  // A decision racing with another one is retried and then finds the case decided (409).
  const inTransaction = (action) => retry(() => store.transaction(action), { attempts: 3, delayMs: 20, sleeper: deps.sleeper, retryable: (e) => e instanceof TxConflict });

  // Step 1: the request is accepted only if the order is not delivered or is delivered within the return period.
  async function createRequest(caller, { order_id: orderId, kind, reason }) {
    let order;
    try {
      order = await ordering.getOrder(orderId);
    } catch (err) {
      if (err.status === 404) throw forbidden();
      throw err;
    }
    if (order.customer_id !== caller.id) throw forbidden();
    if (order.status === 'cancelled') throw conflict('the order is cancelled');
    if (order.status === 'delivered' && clock().getTime() - Date.parse(order.delivered_at) > RETURN_DAYS * DAY) throw conflict(`the order was delivered more than ${RETURN_DAYS} days ago; the return period has ended`);
    const id = makeId('req');
    const request = { id, request_id: id, order_id: orderId, order_number: order.order_number, customer_id: caller.id, seller_ids: order.seller_ids, kind, reason, status: 'pending', open_key: `${orderId}:${kind}`, created_at: now() };
    try {
      await store.create('open_requests', request.open_key, { id: request.open_key, request_id: id });
    } catch (err) {
      if (err instanceof AlreadyExists) throw conflict(`a ${kind} request for this order is already open`);
      throw err;
    }
    await store.create('requests', id, request);
    await publishReliably(deps, 'request-created', { request_id: id, order_id: orderId, customer_id: caller.id, seller_ids: order.seller_ids, kind });
    return requestView(request);
  }

  function requestQuery(caller, query) {
    const where = [caller.roles.includes('seller') ? ['seller_ids', 'array-contains', caller.id] : ['customer_id', '==', caller.id]];
    if (query.status) where.push(['status', '==', query.status]);
    return { where, orderBy: [['created_at', 'desc'], ['id', 'asc']] };
  }

  async function getRequest(caller, requestId) {
    const request = await store.get('requests', requestId);
    if (!request) throw notFound();
    if (request.customer_id !== caller.id && !request.seller_ids.includes(caller.id)) throw forbidden();
    return requestView(request);
  }

  // Step 2 and 4: the seller answers once with a reason; an accepted request asks the Payment Service for the refund; a declined request opens a dispute.
  async function decideRequest(caller, requestId, { decision, reason }) {
    const request = await store.get('requests', requestId);
    if (!request) throw notFound();
    if (!request.seller_ids.includes(caller.id)) throw forbidden();
    if (request.status !== 'pending') throw conflict('the request was already decided');
    const decided = await inTransaction(async (tx) => {
      const current = await tx.get('requests', requestId);
      if (current.status !== 'pending') throw conflict('the request was already decided');
      const next = { ...current, status: decision, decision_reason: reason, decided_at: now(), decided_by: caller.id };
      tx.set('requests', requestId, next);
      tx.delete('open_requests', current.open_key);
      return next;
    });
    const order = await ordering.getOrder(decided.order_id);
    if (decision === 'accepted') await refund({ order, amount: order.seller_totals[caller.id], reference: `request-${requestId}`, owner: { collection: 'requests', id: requestId } });
    else await openDispute(decided, order, caller.id);
    await publishReliably(deps, 'request-decided', { request_id: requestId, order_id: decided.order_id, order_number: decided.order_number, customer_id: decided.customer_id, seller_id: caller.id, kind: decided.kind, decision, reason });
    return requestView(decided);
  }

  async function openDispute(request, order, sellerId) {
    const id = makeId('dsp');
    const opened = now();
    await store.create('disputes', id, {
      id, dispute_id: id, order_id: request.order_id, order_number: request.order_number, customer_id: request.customer_id, seller_id: sellerId, request_id: request.request_id, status: 'open', opened_at: opened,
      events: [{ at: request.created_at, event: `customer asked to ${request.kind} the order: ${request.reason}` }, { at: opened, event: `seller declined the request: ${request.decision_reason}` }],
      order_total_minor: order.total_minor,
    });
    await publishReliably(deps, 'dispute-opened', { dispute_id: id, order_id: request.order_id });
  }

  // Step 4: ask the Payment Service for the refund; when it fails the decision is kept and the refund is marked pending repair, the case is never reopened.
  async function refund({ order, amount, reference, owner }) {
    let outcome = 'issued';
    try {
      await payments.refund(order.payment_id, { amount_minor: amount, reference });
    } catch {
      outcome = 'pending_repair';
      log.error('refund failed; kept for repair', { operation: 'refund' });
    }
    const doc = await store.get(owner.collection, owner.id);
    await store.set(owner.collection, owner.id, { ...doc, refund_status: outcome, events: [...(doc.events || []), { at: now(), event: outcome === 'issued' ? 'refund issued' : 'refund pending repair' }] });
    return outcome;
  }

  // Step 5: the order history for the operator, in time order: order, payment, shipment and case events.
  async function historyOf(dispute) {
    const order = await ordering.getOrder(dispute.order_id);
    const events = [
      ...order.history.map((h) => ({ at: h.at, event: `order ${h.status}` })),
      { at: order.placed_at, event: 'payment confirmed' },
      ...order.shipments.map((s) => ({ at: s.shipped_at, event: `shipment ${s.carrier} ${s.tracking_reference}` })),
      ...dispute.events,
    ];
    return events.sort((a, b) => a.at.localeCompare(b.at));
  }

  async function getDispute(disputeId) {
    const dispute = await store.get('disputes', disputeId);
    if (!dispute) throw notFound();
    return disputeView(dispute, await historyOf(dispute));
  }

  const disputeQuery = (query) => ({ where: query.status ? [['status', '==', query.status]] : [], orderBy: [['opened_at', 'desc'], ['id', 'asc']] });
  const disputeSummary = (d) => disputeView(d, d.events);

  // Step 3: an operator decides a dispute once, with a reason; the audit entry is written first and a failure refuses the decision.
  async function decideDispute(caller, disputeId, { decision, reason, refund_amount_minor: amount }) {
    const dispute = await store.get('disputes', disputeId);
    if (!dispute) throw notFound();
    if (dispute.status !== 'open') throw conflict('the dispute was already settled');
    if (amount !== undefined && decision === 'reject') throw badRequest('a rejection carries no refund amount', [{ field: 'refund_amount_minor', message: 'is only allowed for a refund' }]);
    const refundAmount = decision === 'refund' ? (amount === undefined ? dispute.order_total_minor : amount) : undefined;
    if (refundAmount !== undefined && refundAmount > dispute.order_total_minor) throw badRequest('the refund exceeds the order total', [{ field: 'refund_amount_minor', message: `must not exceed ${dispute.order_total_minor}` }]);
    await audit.record({ action: 'dispute_decided', subject_id: disputeId, operator_id: caller.id, reason });
    const settled = await inTransaction(async (tx) => {
      const current = await tx.get('disputes', disputeId);
      if (current.status !== 'open') throw conflict('the dispute was already settled');
      const next = { ...current, status: decision === 'refund' ? 'refunded' : 'rejected', decision_reason: reason, decided_at: now(), decided_by: caller.id };
      if (refundAmount !== undefined) next.refund_amount_minor = refundAmount;
      tx.set('disputes', disputeId, next);
      return next;
    });
    if (decision === 'refund') await refund({ order: await ordering.getOrder(settled.order_id), amount: refundAmount, reference: `dispute-${disputeId}`, owner: { collection: 'disputes', id: disputeId } });
    await publishReliably(deps, 'dispute-decided', { dispute_id: disputeId, order_id: settled.order_id, order_number: settled.order_number, customer_id: settled.customer_id, seller_id: settled.seller_id, operator_id: caller.id, decision, reason });
    const final = await store.get('disputes', disputeId);
    return disputeView(final, await historyOf(final));
  }

  // Step 6 (a later release, no route): open cases, oldest first, with age, type and parties.
  async function openCases() {
    const open = await store.list('disputes', { where: [['status', '==', 'open']], orderBy: [['opened_at', 'asc'], ['id', 'asc']] });
    return open.map((d) => ({ case_id: d.dispute_id, type: 'dispute', age_hours: Math.floor((clock().getTime() - Date.parse(d.opened_at)) / 3600000), customer_id: d.customer_id, seller_id: d.seller_id }));
  }

  // Step 7 (a later release, no route): an agent's reply is recorded and both parties are told; a refund up to the agent's limit goes to the Payment Service,
  // a refund above the limit is blocked and escalated to the operator.
  async function agentReply({ agent_id: agentId, case_id: caseId, message, refund_minor: amount }) {
    const dispute = await store.get('disputes', caseId);
    if (!dispute) throw notFound();
    const added = [{ at: now(), event: `agent replied: ${message}` }];
    let escalated = false;
    if (amount !== undefined && amount > config.agentRefundLimitMinor) {
      escalated = true;
      added.push({ at: now(), event: 'refund above the agent limit escalated to the operator' });
    } else if (amount !== undefined) {
      await refund({ order: await ordering.getOrder(dispute.order_id), amount, reference: `agent-${caseId}-${agentId}`, owner: { collection: 'disputes', id: caseId } });
    }
    const current = await store.get('disputes', caseId);
    await store.set('disputes', caseId, { ...current, events: [...current.events, ...added] });
    await publishReliably(deps, 'case-replied', { case_id: caseId, customer_id: dispute.customer_id, seller_id: dispute.seller_id, escalated });
    return { case_id: caseId, escalated };
  }

  return { createRequest, requestQuery, getRequest, requestView, decideRequest, getDispute, disputeQuery, disputeSummary, decideDispute, openCases, agentReply };
}
