import { badRequest, unavailable } from './kernel/errors.mjs';
import { addMonths, uuidFrom } from './kernel/util.mjs';

// Audit and Insight Service algorithm (seller design): 1 store an audit entry with a reason of at least 10 characters, 2 never change or delete an entry
// within 12 months, 3 update the daily counters from events, 4 add the daily counters for a figures request.
// If the entry store is unavailable the deciding service refuses the action (NFR-16, SC-12).
export const ACTIONS = ['application_decided', 'listing_removed', 'commission_changed', 'dispute_decided'];
const RETENTION_MONTHS = 12;
const MIN_REASON = 10;

// Which event types are decisions and which action they record.
const DECISION_EVENTS = {
  'application-decided': { action: 'application_decided', subject: 'application_id' },
  'listing-removed': { action: 'listing_removed', subject: 'listing_id' },
  'commission-changed': { action: 'commission_changed', subject: 'commission_id' },
  'dispute-decided': { action: 'dispute_decided', subject: 'dispute_id' },
};
const COUNTED = ['order-placed', 'listing-published', 'dispute-opened', 'dispute-decided'];

const entryView = (e) => ({ audit_entry_id: e.audit_entry_id, operator_id: e.operator_id, action: e.action, subject_id: e.subject_id, reason: e.reason, occurred_at: e.occurred_at, retain_until: e.retain_until.slice(0, 10) });
const dayOf = (iso) => iso.slice(0, 10);
const emptyDay = (key) => ({ id: key, day: key, completed_orders: 0, new_listings: 0, disputes_opened: 0, disputes_closed: 0, customers: {}, sellers: [] });

// Applies one event to the counters of its day.
function applyToDay(day, event) {
  const next = { ...day, customers: { ...day.customers }, sellers: [...day.sellers] };
  const data = event.data;
  const addSellers = (ids) => ids.forEach((id) => { if (!next.sellers.includes(id)) next.sellers.push(id); });
  if (event.type === 'order-placed') {
    next.completed_orders += 1;
    next.customers[data.customer_id] = (next.customers[data.customer_id] || 0) + 1;
    addSellers(data.seller_ids);
  } else if (event.type === 'listing-published') {
    next.new_listings += 1;
    addSellers([data.seller_id]);
  } else if (event.type === 'dispute-opened') next.disputes_opened += 1;
  else next.disputes_closed += 1;
  return next;
}

export function createAuditService(deps) {
  const { store, clock, log } = deps;

  // Steps 1 and 2: the entry id is derived from the decision, so a repeated request or event stores the same entry once and never changes it.
  async function record({ action, subject_id: subjectId, operator_id: operatorId, reason, occurred_at: occurredAt }) {
    if (!ACTIONS.includes(action)) throw badRequest('the action is not an operator action', [{ field: 'action', message: `must be one of ${ACTIONS.join(', ')}` }]);
    if (typeof reason !== 'string' || reason.trim().length < MIN_REASON) throw badRequest('an operator action needs a reason of at least 10 characters', [{ field: 'reason', message: `must have at least ${MIN_REASON} characters` }]);
    const id = uuidFrom(`${action}:${subjectId}`);
    const at = occurredAt || clock().toISOString();
    const entry = { id, audit_entry_id: id, operator_id: operatorId, action, subject_id: subjectId, reason, occurred_at: at, retain_until: addMonths(new Date(at), RETENTION_MONTHS).toISOString() };
    try {
      const earlier = await store.get('audit_entries', id);
      if (earlier) return entryView(earlier);
      await store.create('audit_entries', id, entry);
      log.info('audit entry recorded', { operation: 'record', subject_id: id });
    } catch {
      log.error('audit entry could not be written', { operation: 'record' });
      throw unavailable('the audit record could not be written; the action was refused, retry later');
    }
    return entryView(entry);
  }

  // The store query for a list request: newest first, filtered by action and by the dates.
  function entryQuery(query) {
    const where = [];
    if (query.action) where.push(['action', '==', query.action]);
    if (query.from) where.push(['occurred_at', '>=', `${query.from}T00:00:00.000Z`]);
    if (query.to) where.push(['occurred_at', '<=', `${query.to}T23:59:59.999Z`]);
    return { where, orderBy: [['occurred_at', 'desc'], ['id', 'asc']] };
  }

  // Step 2: the scheduled run removes only entries whose retention has ended.
  async function purgeExpired() {
    const now = clock().toISOString();
    const expired = await store.list('audit_entries', { where: [['retain_until', '<=', now]], orderBy: [['retain_until', 'asc']], limit: 500 });
    for (const entry of expired) await store.delete('audit_entries', entry.id);
    return expired.length;
  }

  // Step 3: counters per day. A processed-event marker makes a repeated delivery change nothing.
  async function countEvent(event) {
    const key = dayOf(event.occurred_at);
    await store.transaction(async (tx) => {
      if (await tx.get('processed_events', event.event_id)) return;
      const day = (await tx.get('trade_days', key)) || emptyDay(key);
      tx.set('trade_days', key, applyToDay(day, event));
      tx.create('processed_events', event.event_id, { id: event.event_id, at: event.occurred_at });
    });
  }

  // A decision event stores its audit entry (the entry the deciding service already wrote is found again, so it is stored once).
  async function consume(event) {
    let handled = false;
    const decision = DECISION_EVENTS[event.type];
    if (decision) {
      await record({ action: decision.action, subject_id: event.data[decision.subject], operator_id: event.data.operator_id, reason: event.data.reason, occurred_at: event.occurred_at });
      handled = true;
    }
    if (COUNTED.includes(event.type)) {
      await countEvent(event);
      handled = true;
    }
    return handled;
  }

  // Step 4: add the daily counters of the month; open disputes are the disputes opened minus closed up to the end of the month.
  async function figures(period) {
    const month = Number(period.slice(5));
    if (month < 1 || month > 12) throw badRequest('the period is not a month', [{ field: 'period', message: 'must be a month between 01 and 12' }]);
    const first = `${period}-01`;
    const last = `${period}-31`;
    const days = await store.list('trade_days', { where: [['day', '>=', first], ['day', '<=', last]], orderBy: [['day', 'asc']] });
    const upTo = await store.list('trade_days', { where: [['day', '<=', last]], orderBy: [['day', 'asc']] });
    const customers = {};
    const sellers = new Set();
    let completed = 0;
    let listings = 0;
    for (const day of days) {
      completed += day.completed_orders;
      listings += day.new_listings;
      day.sellers.forEach((s) => sellers.add(s));
      for (const [id, n] of Object.entries(day.customers)) customers[id] = (customers[id] || 0) + n;
    }
    const open = upTo.reduce((sum, day) => sum + day.disputes_opened - day.disputes_closed, 0);
    return {
      period,
      completed_orders: completed,
      active_sellers: sellers.size,
      new_listings: listings,
      repeat_customers: Object.values(customers).filter((n) => n >= 2).length,
      open_disputes: Math.max(open, 0),
      generated_at: clock().toISOString(),
    };
  }

  // Counters that drifted are rebuilt by replaying the events kept by the event bus.
  async function rebuildCounters(events) {
    for (const day of await store.list('trade_days', { where: [], orderBy: [['day', 'asc']] })) await store.delete('trade_days', day.id);
    for (const mark of await store.list('processed_events', { where: [], orderBy: [['id', 'asc']] })) await store.delete('processed_events', mark.id);
    const counted = events.filter((e) => COUNTED.includes(e.type));
    for (const event of counted) await countEvent(event);
    return counted.length;
  }

  return { record, entryView, entryQuery, purgeExpired, consume, figures, rebuildCounters };
}
