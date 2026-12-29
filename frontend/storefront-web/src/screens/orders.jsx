import { useState } from 'react';
import { formatDate } from '../shared/format.js';
import { Alert, Button, PriceDisplay, ResourceView, Screen, Select, StatusBadge, TextInput, useAction } from '../shared/ui.jsx';
import { useResource } from '../shared/use-resource.js';

function OrderTimeline({ order }) {
  return (
    <ol aria-label="Order history" data-component="order-timeline">
      {order.history.map((h) => <li key={`${h.status}-${h.at}`}>{`${h.status}: ${formatDate(h.at)}`}</li>)}
    </ol>
  );
}

function OrderDetail({ order }) {
  return (
    <article className="stack card">
      <h2>{`Order ${order.order_number}`}</h2>
      <StatusBadge status={order.status} />
      <ul aria-label="Items">
        {order.lines.map((l) => <li key={l.listing_id}>{`${l.quantity} x ${l.title}`}</li>)}
      </ul>
      <p>Total <PriceDisplay minor={order.total_minor} currency={order.currency} /></p>
      {order.shipments.map((s) => <p key={s.seller_order_id}>{`Shipped with ${s.carrier}, tracking reference ${s.tracking_reference}`}</p>)}
      <OrderTimeline order={order} />
      <div className="row">
        <a href={`#/orders/${encodeURIComponent(order.order_id)}/return`}>Cancel or return</a>
        {order.status === 'delivered' ? <a href={`#/orders/${encodeURIComponent(order.order_id)}/rate`}>Rate this purchase</a> : null}
      </div>
    </article>
  );
}

function OrderList({ api }) {
  const [tokens, setTokens] = useState([undefined]);
  const token = tokens[tokens.length - 1];
  const orders = useResource(() => api.listOrders({ page_size: 20, page_token: token }), [token]);
  return (
    <ResourceView resource={orders} isEmpty={(page) => page.items.length === 0} empty={{ title: 'No orders yet', text: 'When you buy something, your orders and their tracking appear here.', action: <a href="#/">Start shopping</a> }} loadingLabel="Loading your orders">
      {(page) => (
        <div className="stack">
          <ul aria-label="Your orders">
            {page.items.map((o) => (
              <li key={o.order_id} className="card" data-component="order-row">
                <a href={`#/orders/${encodeURIComponent(o.order_id)}`}>{o.order_number}</a>
                <StatusBadge status={o.status} />
                <span>{formatDate(o.placed_at)}</span>
                <PriceDisplay minor={o.total_minor} currency={o.currency} />
              </li>
            ))}
          </ul>
          <nav className="row" aria-label="Pages" data-component="pagination">
            <Button variant="secondary" disabled={tokens.length === 1} onClick={() => setTokens(tokens.slice(0, -1))}>Previous page</Button>
            <Button variant="secondary" disabled={page.next_page_token === undefined} onClick={() => setTokens([...tokens, page.next_page_token])}>Next page</Button>
          </nav>
        </div>
      )}
    </ResourceView>
  );
}

function OrderById({ api, id }) {
  const order = useResource(() => api.getOrder(id), [id]);
  return (
    <ResourceView resource={order} isEmpty={() => false} empty={{ title: '', text: '' }} loadingLabel="Loading the order">
      {(o) => <OrderDetail order={o} />}
    </ResourceView>
  );
}

// Screen SCR-07 "Track an order" (US-P2-09): the orders of the customer with status and tracking, or one order with its history.
export function OrdersScreen({ services, params }) {
  return (
    <Screen title="Track an order" data-screen="SCR-07">
      {params.id === undefined ? <OrderList api={services.api} /> : <OrderById api={services.api} id={params.id} />}
    </Screen>
  );
}

// Screen SCR-08 "Request a cancellation or return" (US-P2-10): the request, its reason and the status of earlier requests on the order.
export function ReturnScreen({ services, params }) {
  const { api } = services;
  const [form, setForm] = useState({ kind: 'return', reason: '' });
  const requests = useResource(() => api.listRequests({ page_size: 100 }), []);
  const [created, setCreated] = useState([]);
  const send = useAction(async () => {
    const request = await api.createRequest({ order_id: params.id, kind: form.kind, reason: form.reason });
    const fresh = await api.getRequest(request.request_id);
    setCreated([fresh]);
    return fresh;
  });
  return (
    <Screen title="Request a cancellation or return" data-screen="SCR-08">
      <form className="stack" onSubmit={(event) => { event.preventDefault(); send.submit(); }}>
        <Select label="What do you want to do" id="kind" value={form.kind} onChange={(kind) => setForm({ ...form, kind })} options={[{ value: 'return', label: 'Return the items' }, { value: 'cancellation', label: 'Cancel the order' }]} />
        <TextInput label="Reason" id="reason" value={form.reason} onChange={(reason) => setForm({ ...form, reason })} hint="Tell the seller what is wrong" error="" multiline />
        {send.error === '' ? null : <Alert kind="error">{send.error}</Alert>}
        {send.result === null ? null : <Alert kind="success">Your request was sent to the seller.</Alert>}
        <Button variant="primary" type="submit" busy={send.busy} disabled={form.reason.trim() === ''}>Send request</Button>
      </form>
      <ResourceView resource={requests} isEmpty={(page) => page.items.filter((r) => r.order_id === params.id).length === 0 && created.length === 0} empty={{ title: 'No requests yet', text: 'Requests you send for this order appear here with their status.' }} loadingLabel="Loading your requests">
        {(page) => (
          <ul aria-label="Requests on this order">
            {[...created, ...page.items.filter((r) => r.order_id === params.id && !created.some((c) => c.request_id === r.request_id))].map((r) => (
              <li key={r.request_id}>{`${r.kind}: `}<StatusBadge status={r.status} />{r.decision_reason === undefined ? '' : ` ${r.decision_reason}`}</li>
            ))}
          </ul>
        )}
      </ResourceView>
    </Screen>
  );
}

// Screen SCR-09 "Rate a purchase" (US-P2-11): a whole number from 1 to 5 and an optional comment, once per order.
export function RateScreen({ services, params }) {
  const { api } = services;
  const [form, setForm] = useState({ score: '5', comment: '' });
  const rate = useAction(() => {
    const body = { order_id: params.id, score: Number(form.score) };
    if (form.comment !== '') body.comment = form.comment;
    return api.createRating(body);
  });
  return (
    <Screen title="Rate a purchase" data-screen="SCR-09">
      <form className="stack" onSubmit={(event) => { event.preventDefault(); rate.submit(); }}>
        <Select label="Rating" id="score" value={form.score} onChange={(score) => setForm({ ...form, score })} options={[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `${n} of 5` }))} />
        <TextInput label="Comment" id="comment" value={form.comment} onChange={(comment) => setForm({ ...form, comment })} hint="Optional" error="" multiline />
        {rate.error === '' ? null : <Alert kind="error">{rate.error}</Alert>}
        {rate.result === null ? null : <Alert kind="success">Thank you for rating this purchase.</Alert>}
        <Button variant="primary" type="submit" busy={rate.busy}>Send rating</Button>
      </form>
    </Screen>
  );
}
