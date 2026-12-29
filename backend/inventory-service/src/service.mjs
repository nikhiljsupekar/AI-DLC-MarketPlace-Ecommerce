import { conflict, forbidden, notFound, TxConflict } from './kernel/errors.mjs';
import { retry } from './kernel/util.mjs';
import { publishReliably } from './kernel/outbox.mjs';

// Inventory Service algorithm (seller design): 1 stock change, 2 reserve, 3 release, 4 sell; transaction conflicts are retried 3 times, then refused.
const view = (s) => ({
  listing_id: s.listing_id,
  stock_quantity: s.stock_quantity,
  reserved_quantity: s.reserved_quantity,
  available_quantity: s.stock_quantity - s.reserved_quantity,
  updated_at: s.updated_at,
});

export function createInventoryService(deps) {
  const { store, clock } = deps;
  const stamp = () => clock().toISOString();

  // Retries a transaction on conflict with a short back-off, then refuses; nothing is stored by a refused attempt.
  async function inTransaction(action) {
    try {
      return await retry(() => store.transaction(action), { attempts: 3, delayMs: 20, sleeper: deps.sleeper, retryable: (e) => e instanceof TxConflict });
    } catch (err) {
      if (err instanceof TxConflict) throw conflict('the stock is being changed by other orders; retry');
      throw err;
    }
  }

  const announce = (stock) => publishReliably(deps, 'stock-changed', { listing_id: stock.listing_id, seller_id: stock.seller_id, stock_quantity: stock.stock_quantity, available_quantity: stock.stock_quantity - stock.reserved_quantity });

  const ownerOnly = (caller, stock) => {
    if (stock.seller_id !== caller.id) throw forbidden();
  };

  async function getStock(caller, listingId) {
    const stock = await store.get('stocks', listingId);
    if (!stock) throw notFound();
    ownerOnly(caller, stock);
    return view(stock);
  }

  // Step 1: a stock change checks the value is not negative (the route validates it), stores it and publishes a stock-changed event.
  async function updateStock(caller, listingId, quantity) {
    const stock = await inTransaction(async (tx) => {
      const current = await tx.get('stocks', listingId);
      if (!current) throw notFound();
      ownerOnly(caller, current);
      if (quantity < current.reserved_quantity) throw conflict(`the stock cannot be set below the ${current.reserved_quantity} reserved units`);
      const next = { ...current, stock_quantity: quantity, updated_at: stamp() };
      tx.set('stocks', listingId, next);
      return next;
    });
    await announce(stock);
    return view(stock);
  }

  // Step 2: in one transaction read the stock level, check stock minus reserved covers the quantity, add the reservation; otherwise refuse with the maximum available.
  async function reserve(reference, lines) {
    const wanted = {};
    for (const line of lines) wanted[line.listing_id] = (wanted[line.listing_id] || 0) + line.quantity;
    return inTransaction(async (tx) => {
      const earlier = await tx.get('reservations', reference);
      if (earlier) return { reference, status: earlier.status };
      const updated = [];
      for (const [listingId, quantity] of Object.entries(wanted)) {
        const stock = await tx.get('stocks', listingId);
        const available = stock ? stock.stock_quantity - stock.reserved_quantity : 0;
        if (available < quantity) throw conflict('the stock does not cover the quantity', { max_available_quantity: available });
        updated.push({ ...stock, reserved_quantity: stock.reserved_quantity + quantity, updated_at: stamp() });
      }
      for (const stock of updated) tx.set('stocks', stock.listing_id, stock);
      tx.create('reservations', reference, { reference, status: 'reserved', lines: Object.entries(wanted).map(([listing_id, quantity]) => ({ listing_id, quantity })), created_at: stamp() });
      return { reference, status: 'reserved' };
    });
  }

  // Steps 3 and 4 share one shape: a reserved reservation moves to its next status once; a repeat changes nothing.
  async function settle(reference, outcome) {
    const sold = [];
    const result = await inTransaction(async (tx) => {
      const reservation = await tx.get('reservations', reference);
      if (!reservation) throw notFound();
      if (reservation.status === outcome) return { reference, status: outcome };
      if (reservation.status !== 'reserved') throw conflict(`the reservation is already ${reservation.status}`);
      for (const line of reservation.lines) {
        const stock = await tx.get('stocks', line.listing_id);
        const next = { ...stock, reserved_quantity: stock.reserved_quantity - line.quantity, updated_at: stamp() };
        if (outcome === 'sold') next.stock_quantity = stock.stock_quantity - line.quantity;
        tx.set('stocks', line.listing_id, next);
        sold.push(next);
      }
      tx.set('reservations', reference, { ...reservation, status: outcome, settled_at: stamp() });
      return { reference, status: outcome };
    });
    if (outcome === 'sold') for (const stock of sold) await announce(stock);
    return result;
  }

  const release = (reference) => settle(reference, 'released');
  const sell = (reference) => settle(reference, 'sold');

  // A listing event creates the stock document or applies a changed quantity, never below the reserved units.
  async function consume(event) {
    if (event.type !== 'listing-changed' || event.data.stock_quantity === undefined) return false;
    const { listing_id: listingId, seller_id: sellerId, stock_quantity: quantity } = event.data;
    const stock = await inTransaction(async (tx) => {
      const current = await tx.get('stocks', listingId);
      const base = current || { listing_id: listingId, seller_id: sellerId, reserved_quantity: 0 };
      const next = { ...base, stock_quantity: Math.max(quantity, base.reserved_quantity), updated_at: stamp() };
      tx.set('stocks', listingId, next);
      return next;
    });
    await announce(stock);
    return true;
  }

  // The availability of any listing for the Ordering Service (internal).
  async function availability(listingId) {
    const stock = await store.get('stocks', listingId);
    if (!stock) throw notFound();
    return { ...view(stock), seller_id: stock.seller_id };
  }

  return { getStock, updateStock, reserve, release, sell, consume, availability };
}
