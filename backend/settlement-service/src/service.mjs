import { AlreadyExists, badRequest, notFound } from './kernel/errors.mjs';
import { publishReliably } from './kernel/outbox.mjs';
import { addDays } from './kernel/util.mjs';
import { slicePage } from './kernel/page.mjs';

// Settlement Service algorithm (operator design): 1 a commission change by an operator with a reason of at least 10 characters (the audit entry is written first, a failure refuses the change),
// 2 a fee preview, 3 one settlement entry per order and seller with the commission rate fixed on the order, 4 payout statements per month.
// Assumptions (questions for the Product Manager): the payout date is PAYOUT_DELAY_DAYS after the order is placed (Q-6, default 14 days = the return period);
// the default rate before any change is DEFAULT_COMMISSION_PERCENT; the marketplace has one currency (D4).
export const rateOf = (valueMinor, ratePercent) => Math.round((valueMinor * ratePercent) / 100);
const monthOf = (iso) => iso.slice(0, 7);

export function createSettlementService(deps) {
  const { store, audit, clock, makeId, config } = deps;

  async function currentRate() {
    const [latest] = await store.list('commissions', { where: [], orderBy: [['effective_from', 'desc'], ['id', 'desc']], limit: 1 });
    return latest ? { commission_id: latest.commission_id, rate_percent: latest.rate_percent, effective_from: latest.effective_from } : { commission_id: null, rate_percent: config.defaultPercent, effective_from: null };
  }

  // Step 1: the audit entry comes first; if it cannot be written the change is refused and nothing is stored (NFR-16).
  async function createCommission(caller, { rate_percent: rate, reason }) {
    const commissionId = makeId('com');
    await audit.record({ action: 'commission_changed', subject_id: commissionId, operator_id: caller.id, reason });
    const commission = { id: commissionId, commission_id: commissionId, rate_percent: rate, reason, set_by: caller.id, effective_from: clock().toISOString() };
    await store.create('commissions', commissionId, commission);
    await publishReliably(deps, 'commission-changed', { commission_id: commissionId, rate_percent: rate, operator_id: caller.id, reason });
    return commissionView(commission);
  }

  const commissionView = (c) => ({ commission_id: c.commission_id, rate_percent: c.rate_percent, reason: c.reason, set_by: c.set_by, effective_from: c.effective_from });

  // Step 2: the current rate and the net amount for the entered price.
  async function feePreview(priceMinor) {
    const { rate_percent: rate } = await currentRate();
    const commission = rateOf(priceMinor, rate);
    return { price_minor: priceMinor, currency: config.currency, commission_rate_percent: rate, commission_minor: commission, net_minor: priceMinor - commission };
  }

  // Step 3: an order event writes one entry per seller order, keyed by order and seller, so a retry never writes twice.
  async function consume(event) {
    if (event.type !== 'order-placed') return false;
    const data = event.data;
    for (const sellerOrder of data.seller_orders) {
      const commission = rateOf(sellerOrder.total_minor, data.commission_rate_percent);
      const id = `${data.order_id}:${sellerOrder.seller_id}`;
      const entry = {
        id,
        order_id: data.order_id,
        order_number: data.order_number,
        seller_id: sellerOrder.seller_id,
        order_value_minor: sellerOrder.total_minor,
        commission_rate_percent: data.commission_rate_percent,
        commission_minor: commission,
        amount_due_minor: sellerOrder.total_minor - commission,
        currency: data.currency,
        placed_at: data.placed_at,
        period: monthOf(data.placed_at),
        payout_date: addDays(new Date(data.placed_at), config.payoutDelayDays).toISOString().slice(0, 10),
      };
      try {
        await store.create('settlement_entries', id, entry);
      } catch (err) {
        if (!(err instanceof AlreadyExists)) throw err;
      }
    }
    return true;
  }

  // Step 4: the statements of a seller by month, built from the entries.
  async function entriesOf(sellerId, where) {
    return store.list('settlement_entries', { where: [['seller_id', '==', sellerId], ...where], orderBy: [['placed_at', 'asc'], ['id', 'asc']] });
  }

  const statementOf = (sellerId, period, entries) => {
    const [year, month] = period.split('-').map(Number);
    const periodStart = new Date(Date.UTC(year, month - 1, 1));
    const periodEnd = new Date(Date.UTC(year, month, 0));
    return {
      statement_id: period,
      seller_id: sellerId,
      period_start: periodStart.toISOString().slice(0, 10),
      period_end: periodEnd.toISOString().slice(0, 10),
      entries: entries.map((e) => ({ order_id: e.order_id, order_number: e.order_number, order_value_minor: e.order_value_minor, commission_minor: e.commission_minor, amount_due_minor: e.amount_due_minor, payout_date: e.payout_date })),
      total_due_minor: entries.reduce((sum, e) => sum + e.amount_due_minor, 0),
      currency: entries[0].currency,
      issued_at: new Date(Date.UTC(year, month, 1)).toISOString(),
    };
  };

  async function listStatements(caller, query) {
    const entries = await entriesOf(caller.id, []);
    const periods = [...new Set(entries.map((e) => e.period))].sort().reverse();
    const page = slicePage(periods, query);
    return { items: page.items.map((p) => statementOf(caller.id, p, entries.filter((e) => e.period === p))), next: page.next };
  }

  async function getStatement(caller, period) {
    const month = Number(period.slice(5));
    if (month < 1 || month > 12) throw badRequest('the statement is a month', [{ field: 'statement_id', message: 'must be a month between 01 and 12' }]);
    const entries = await entriesOf(caller.id, [['period', '==', period]]);
    if (entries.length === 0) throw notFound();
    return statementOf(caller.id, period, entries);
  }

  return { createCommission, feePreview, currentRate, consume, listStatements, getStatement, commissionView };
}
