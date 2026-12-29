import { badRequest, conflict, notFound, TxConflict } from './kernel/errors.mjs';
import { retry } from './kernel/util.mjs';
import { publishReliably } from './kernel/outbox.mjs';

// Ordering Service algorithm (customer design): 1 a cart change checks the quantity against the availability from the Inventory Service and keeps lines grouped by seller,
// 2 at checkout the prices, titles and sellers are snapshotted, the current commission rate is read, the stock of every line is reserved and the Payment Service starts a payment,
// 3 when the payment is confirmed the order is created with a unique number, split into one seller order per seller, marked paid, the reservations become sales and an order-placed
// event is published (a repeated confirmation changes nothing), 4 a shipment sets a paid seller order shipped, later events set delivered or cancelled, 5 carts, orders and seller
// orders are returned only to their owner or the seller concerned. Failure handling: a failed or expired payment releases the reservations and keeps the cart; an order that
// cannot be saved after a confirmed payment is marked for repair and alerts (NFR-15) rather than lost.
export const CHECKOUT_GRACE_MINUTES = 30;
const MAX_LINE = 99;

const orderNumber = (n) => `ORD-${String(n).padStart(8, '0')}`;

export function createOrderingService(deps) {
  const { store, catalogue, inventory, settlement, payments, cipher, clock, makeId, log } = deps;
  const now = () => clock().toISOString();

  // ---- carts (step 1)
  function cartView(cart) {
    const groups = new Map();
    for (const line of cart.lines) {
      if (!groups.has(line.seller_id)) groups.set(line.seller_id, { seller_id: line.seller_id, seller_name: line.seller_name, lines: [], subtotal_minor: 0 });
      const group = groups.get(line.seller_id);
      const total = line.quantity * line.unit_price_minor;
      group.lines.push({ item_id: line.item_id, listing_id: line.listing_id, title: line.title, quantity: line.quantity, unit_price_minor: line.unit_price_minor, line_total_minor: total });
      group.subtotal_minor += total;
    }
    const list = [...groups.values()];
    return { cart_id: cart.cart_id, customer_id: cart.customer_id, groups: list, total_minor: list.reduce((s, g) => s + g.subtotal_minor, 0), currency: cart.currency, updated_at: cart.updated_at };
  }

  // Reading a cart also says whether each line can still be bought: `available` is false when the listing is gone (removed or unpublished) and is left out
  // when the catalogue cannot answer, so a slow dependency never hides the cart.
  async function withAvailability(view) {
    await Promise.all(view.groups.flatMap((g) => g.lines).map(async (line) => {
      try {
        await catalogue.snapshot(line.listing_id);
        line.available = true;
      } catch (err) {
        if (err.status === 404) line.available = false;
      }
    }));
    return view;
  }

  // A cart belongs to the signed-in customer and survives sign-in: there is one per customer.
  async function createCart(caller, currency) {
    const existing = await store.get('customer_carts', caller.id);
    if (existing) return withAvailability(cartView(await store.get('carts', existing.cart_id)));
    const id = makeId('crt');
    const cart = { id, cart_id: id, customer_id: caller.id, currency: currency || deps.config.currency, lines: [], updated_at: now() };
    await store.create('carts', id, cart);
    await store.set('customer_carts', caller.id, { id: caller.id, cart_id: id });
    return cartView(cart);
  }

  async function ownCart(caller, cartId) {
    const cart = await store.get('carts', cartId);
    if (!cart || cart.customer_id !== caller.id) throw notFound();
    return cart;
  }

  async function getCart(caller, cartId) {
    return withAvailability(cartView(await ownCart(caller, cartId)));
  }

  // The quantity must be within the availability; the refusal names the maximum available.
  async function checkAvailability(listingId, quantity) {
    const stock = await inventory.availability(listingId);
    if (quantity > stock.available_quantity) throw conflict('the quantity exceeds the stock available', { max_available_quantity: stock.available_quantity });
  }

  async function addItem(caller, cartId, { listing_id: listingId, quantity }) {
    const cart = await ownCart(caller, cartId);
    let snapshot;
    try {
      snapshot = await catalogue.snapshot(listingId);
    } catch (err) {
      if (err.status === 404) throw badRequest('the listing is not available', [{ field: 'listing_id', message: 'is not a published listing' }]);
      throw err;
    }
    if (snapshot.currency !== cart.currency) throw badRequest('the listing is priced in another currency', [{ field: 'listing_id', message: `is priced in ${snapshot.currency}, the cart is in ${cart.currency}` }]);
    const earlier = cart.lines.find((l) => l.listing_id === listingId);
    const wanted = (earlier ? earlier.quantity : 0) + quantity;
    if (wanted > MAX_LINE) throw badRequest('a line holds at most 99 units', [{ field: 'quantity', message: 'would exceed 99 units' }]);
    await checkAvailability(listingId, wanted);
    const line = { item_id: earlier ? earlier.item_id : makeId('itm'), listing_id: listingId, quantity: wanted, unit_price_minor: snapshot.price_minor, title: snapshot.title, seller_id: snapshot.seller_id, seller_name: snapshot.seller_name };
    const next = { ...cart, lines: earlier ? cart.lines.map((l) => (l.listing_id === listingId ? line : l)) : [...cart.lines, line], updated_at: now() };
    await store.set('carts', cartId, next);
    return cartView(next);
  }

  async function changeItem(caller, cartId, itemId, quantity) {
    const cart = await ownCart(caller, cartId);
    const line = cart.lines.find((l) => l.item_id === itemId);
    if (!line) throw notFound();
    await checkAvailability(line.listing_id, quantity);
    const next = { ...cart, lines: cart.lines.map((l) => (l.item_id === itemId ? { ...l, quantity } : l)), updated_at: now() };
    await store.set('carts', cartId, next);
    return cartView(next);
  }

  async function removeItem(caller, cartId, itemId) {
    const cart = await ownCart(caller, cartId);
    if (!cart.lines.some((l) => l.item_id === itemId)) throw notFound();
    await store.set('carts', cartId, { ...cart, lines: cart.lines.filter((l) => l.item_id !== itemId), updated_at: now() });
  }

  // ---- checkout (step 2)
  async function checkout(caller, { cart_id: cartId, delivery_address: address, expected_total_minor: expected, return_url: returnUrl }) {
    const cart = await ownCart(caller, cartId);
    if (cart.lines.length === 0) throw badRequest('the cart is empty', [{ field: 'cart_id', message: 'has no lines' }]);
    const lines = [];
    for (const line of cart.lines) {
      const snapshot = await catalogue.snapshot(line.listing_id).catch((err) => {
        if (err.status === 404) throw conflict(`${line.title} is no longer available`, { max_available_quantity: 0 });
        throw err;
      });
      lines.push({ seller_id: snapshot.seller_id, seller_name: snapshot.seller_name, listing_id: line.listing_id, title: snapshot.title, quantity: line.quantity, unit_price_minor: snapshot.price_minor });
    }
    const total = lines.reduce((s, l) => s + l.quantity * l.unit_price_minor, 0);
    if (total !== expected) throw conflict('the prices changed since the cart was shown; the total is now different');
    const { rate_percent: rate } = await settlement.currentRate();
    const reference = makeId('chk');
    await inventory.reserve({ reference, lines: lines.map((l) => ({ listing_id: l.listing_id, quantity: l.quantity })) });
    let started;
    try {
      started = await payments.start({ order_reference: reference, customer_id: caller.id, amount_minor: total, currency: cart.currency, return_url: returnUrl });
    } catch (err) {
      await inventory.release(reference).catch(() => log.error('reservation could not be released', { operation: 'createOrder' }));
      throw err;
    }
    await store.create('checkouts', started.payment_id, {
      id: started.payment_id, payment_id: started.payment_id, reference, cart_id: cartId, customer_id: caller.id, status: 'pending', lines, total_minor: total, currency: cart.currency,
      commission_rate_percent: rate, delivery_address_enc: await cipher.encrypt(JSON.stringify(address)), created_at: now(), expires_at: started.expires_at,
    });
    return started;
  }

  // ---- payment outcomes (step 3 and the failure handling)
  async function consume(event) {
    const data = event.data;
    if (event.type === 'payment-confirmed') return paymentConfirmed(data.payment_id);
    if (event.type === 'payment-failed') return paymentFailed(data.payment_id);
    if (event.type === 'order-delivered') return markDelivered(data.order_id, data.seller_order_id);
    if (event.type === 'request-decided' && data.decision === 'accepted' && data.kind === 'cancellation') return cancelOrder(data.order_id);
    return false;
  }

  async function paymentFailed(paymentId) {
    const checkout = await store.get('checkouts', paymentId);
    if (!checkout || checkout.status !== 'pending') return false;
    await inventory.release(checkout.reference);
    await store.set('checkouts', paymentId, { ...checkout, status: 'failed' });
    return true;
  }

  async function paymentConfirmed(paymentId) {
    const checkout = await store.get('checkouts', paymentId);
    if (!checkout || checkout.status === 'completed') return false;
    try {
      if (checkout.status !== 'pending') await inventory.reserve({ reference: checkout.reference, lines: checkout.lines.map((l) => ({ listing_id: l.listing_id, quantity: l.quantity })) });
      const placed = await createOrder(checkout);
      if (!placed) return false;
      await inventory.sell(checkout.reference);
      await publishReliably(deps, 'order-placed', placed);
      return true;
    } catch (err) {
      // The payment was taken but the order could not be saved: keep the payment for repair and raise the alert (NFR-15) instead of losing it.
      await store.set('repairs', paymentId, { id: paymentId, payment_id: paymentId, customer_id: checkout.customer_id, total_minor: checkout.total_minor, reason: err.message, at: now() });
      log.error('order could not be saved after payment; marked for repair', { operation: 'paymentConfirmed' });
      throw err;
    }
  }

  async function createOrder(checkout) {
    const orderId = makeId('ord');
    const placedAt = now();
    const bySeller = new Map();
    for (const l of checkout.lines) bySeller.set(l.seller_id, [...(bySeller.get(l.seller_id) || []), l]);
    return retry(() => store.transaction(async (tx) => {
      const current = await tx.get('checkouts', checkout.payment_id);
      if (current.status === 'completed') return null;
      const counter = (await tx.get('counters', 'orders')) || { id: 'orders', last: 0 };
      const number = orderNumber(counter.last + 1);
      tx.set('counters', 'orders', { ...counter, last: counter.last + 1 });
      const sellerOrders = [...bySeller.entries()].map(([sellerId, lines]) => ({
        id: makeId('sor'), seller_id: sellerId, lines, total_minor: lines.reduce((s, l) => s + l.quantity * l.unit_price_minor, 0),
      }));
      const lines = checkout.lines.map((l) => ({ ...l, line_total_minor: l.quantity * l.unit_price_minor }));
      tx.create('orders', orderId, {
        id: orderId, order_id: orderId, order_number: number, customer_id: checkout.customer_id, status: 'paid', lines, delivery_address_enc: checkout.delivery_address_enc, shipments: [],
        history: [{ status: 'paid', at: placedAt }], total_minor: checkout.total_minor, currency: checkout.currency, placed_at: placedAt, payment_id: checkout.payment_id,
        seller_ids: [...bySeller.keys()], listing_ids: checkout.lines.map((l) => l.listing_id), seller_order_ids: sellerOrders.map((s) => s.id),
      });
      for (const so of sellerOrders) {
        tx.create('seller_orders', so.id, {
          id: so.id, seller_order_id: so.id, order_id: orderId, order_number: number, seller_id: so.seller_id, customer_id: checkout.customer_id, status: 'paid', lines: so.lines,
          delivery_address_enc: checkout.delivery_address_enc, total_minor: so.total_minor, currency: checkout.currency, placed_at: placedAt,
        });
      }
      tx.set('checkouts', checkout.payment_id, { ...current, status: 'completed', order_id: orderId });
      const cart = await tx.get('carts', checkout.cart_id);
      if (cart) tx.set('carts', checkout.cart_id, { ...cart, lines: [], updated_at: placedAt });
      return {
        order_id: orderId, order_number: number, customer_id: checkout.customer_id, payment_id: checkout.payment_id, total_minor: checkout.total_minor, currency: checkout.currency, placed_at: placedAt,
        commission_rate_percent: checkout.commission_rate_percent, seller_ids: [...bySeller.keys()], seller_orders: sellerOrders.map((s) => ({ seller_order_id: s.id, seller_id: s.seller_id, total_minor: s.total_minor })),
      };
    }), { attempts: 3, delayMs: 20, sleeper: deps.sleeper, retryable: (e) => e instanceof TxConflict });
  }

  // Checkouts whose payment never answered are released after the session expired plus a grace period; the cart stays.
  async function expireCheckouts() {
    const pending = await store.list('checkouts', { where: [['status', '==', 'pending']], orderBy: [['created_at', 'asc'], ['id', 'asc']], limit: 200 });
    let expired = 0;
    for (const checkout of pending) {
      if (clock().getTime() < Date.parse(checkout.expires_at) + CHECKOUT_GRACE_MINUTES * 60000) continue;
      await inventory.release(checkout.reference);
      await store.set('checkouts', checkout.payment_id, { ...checkout, status: 'expired' });
      expired += 1;
    }
    return expired;
  }

  // ---- reading (step 5)
  async function orderView(order) {
    return {
      order_id: order.order_id, order_number: order.order_number, customer_id: order.customer_id, status: order.status,
      lines: order.lines.map((l) => ({ seller_id: l.seller_id, listing_id: l.listing_id, title: l.title, quantity: l.quantity, unit_price_minor: l.unit_price_minor, line_total_minor: l.line_total_minor })),
      delivery_address: JSON.parse(await cipher.decrypt(order.delivery_address_enc)), shipments: order.shipments, history: order.history, total_minor: order.total_minor, currency: order.currency, placed_at: order.placed_at,
    };
  }

  async function getOrder(caller, orderId) {
    const order = await store.get('orders', orderId);
    if (!order) throw notFound();
    if (order.customer_id !== caller.id && !caller.roles.includes('operator')) throw notFound();
    return orderView(order);
  }

  const customerOrders = (caller, query) => ({ where: [['customer_id', '==', caller.id], ...(query.status ? [['status', '==', query.status]] : [])], orderBy: [['placed_at', 'desc'], ['id', 'asc']] });
  const sellerOrdersQuery = (caller, query) => ({ where: [['seller_id', '==', caller.id], ...(query.status ? [['status', '==', query.status]] : [])], orderBy: [['placed_at', 'desc'], ['id', 'asc']] });

  async function sellerOrderView(so) {
    const body = {
      seller_order_id: so.seller_order_id, order_id: so.order_id, order_number: so.order_number, status: so.status,
      lines: so.lines.map((l) => ({ listing_id: l.listing_id, title: l.title, quantity: l.quantity, unit_price_minor: l.unit_price_minor, line_total_minor: l.quantity * l.unit_price_minor })),
      delivery_address: JSON.parse(await cipher.decrypt(so.delivery_address_enc)), total_minor: so.total_minor, currency: so.currency, placed_at: so.placed_at,
    };
    return so.shipment ? { ...body, shipment: so.shipment } : body;
  }

  async function ownSellerOrder(caller, id) {
    const so = await store.get('seller_orders', id);
    if (!so || so.seller_id !== caller.id) throw notFound();
    return so;
  }

  async function getSellerOrder(caller, id) {
    return sellerOrderView(await ownSellerOrder(caller, id));
  }

  // ---- shipping, delivery and cancellation (step 4)
  async function ship(caller, id, { carrier, tracking_reference: tracking }) {
    const so = await ownSellerOrder(caller, id);
    if (so.status !== 'paid') throw conflict(`the seller order is ${so.status}, not paid`);
    const shippedAt = now();
    const shipment = { carrier, tracking_reference: tracking, shipped_at: shippedAt };
    const next = { ...so, status: 'shipped', shipment };
    await store.transaction(async (tx) => {
      const order = await tx.get('orders', so.order_id);
      const shipments = [...order.shipments, { seller_order_id: id, ...shipment }];
      const all = (await Promise.all(order.seller_order_ids.map((sid) => (sid === id ? next : tx.get('seller_orders', sid))))).every((s) => s.status === 'shipped');
      tx.set('seller_orders', id, next);
      tx.set('orders', so.order_id, { ...order, shipments, ...(all ? { status: 'shipped', history: [...order.history, { status: 'shipped', at: shippedAt }] } : {}) });
    });
    await publishReliably(deps, 'order-shipped', { order_id: so.order_id, order_number: so.order_number, customer_id: so.customer_id, seller_order_id: id, carrier, tracking_reference: tracking });
    return sellerOrderView(next);
  }

  // A delivery event sets one seller order or all of an order delivered; the order is delivered when every seller order is.
  async function markDelivered(orderId, sellerOrderId) {
    const done = await store.transaction(async (tx) => {
      const order = await tx.get('orders', orderId);
      if (!order || order.status === 'delivered' || order.status === 'cancelled') return false;
      const sellerOrders = await Promise.all(order.seller_order_ids.map((sid) => tx.get('seller_orders', sid)));
      const at = now();
      const updated = sellerOrders.map((so) => (sellerOrderId === undefined || so.seller_order_id === sellerOrderId ? { ...so, status: 'delivered' } : so));
      for (const so of updated) tx.set('seller_orders', so.seller_order_id, so);
      const all = updated.every((so) => so.status === 'delivered');
      tx.set('orders', orderId, all ? { ...order, status: 'delivered', delivered_at: at, history: [...order.history, { status: 'delivered', at }] } : order);
      return all;
    });
    return done;
  }

  async function cancelOrder(orderId) {
    return store.transaction(async (tx) => {
      const order = await tx.get('orders', orderId);
      if (!order || order.status !== 'paid') return false;
      const at = now();
      for (const sid of order.seller_order_ids) tx.set('seller_orders', sid, { ...(await tx.get('seller_orders', sid)), status: 'cancelled' });
      tx.set('orders', orderId, { ...order, status: 'cancelled', history: [...order.history, { status: 'cancelled', at }] });
      return true;
    });
  }

  // The order for the Returns and Disputes Service and the Reputation Service (internal).
  async function orderForService(orderId) {
    const order = await store.get('orders', orderId);
    if (!order) throw notFound();
    return {
      order_id: order.order_id, order_number: order.order_number, customer_id: order.customer_id, status: order.status, seller_ids: order.seller_ids, listing_ids: order.listing_ids,
      placed_at: order.placed_at, delivered_at: order.delivered_at || null, total_minor: order.total_minor, currency: order.currency, payment_id: order.payment_id, history: order.history,
      shipments: order.shipments, seller_totals: order.lines.reduce((totals, l) => ({ ...totals, [l.seller_id]: (totals[l.seller_id] || 0) + l.line_total_minor }), {}),
    };
  }

  return { createCart, getCart, addItem, changeItem, removeItem, checkout, consume, expireCheckouts, getOrder, customerOrders, sellerOrdersQuery, orderView, sellerOrderView, getSellerOrder, ship, orderForService, cartView };
}
