import { useState } from 'react';
import { formatDate } from '../shared/format.js';
import { Alert, Button, DataTable, Dialog, PagedTable, PriceDisplay, ReasonDialog, ResourceView, Screen, StatusBadge, TextInput, useAction } from '../shared/ui.jsx';
import { useResource } from '../shared/use-resource.js';

export const PAGE_SIZE = 20;

// Stock of one listing: the units, the reserved units and the availability, and a change of the stock (never below the reserved units).
function StockEditor({ api, listingId, onDone }) {
  const stock = useResource(() => api.getStock(listingId), [listingId]);
  const [quantity, setQuantity] = useState('');
  const save = useAction(async () => {
    await api.updateStock(listingId, Number(quantity));
    onDone();
    return true;
  });
  return (
    <ResourceView resource={stock} isEmpty={() => false} empty={{ title: '', text: '' }} loadingLabel="Loading the stock">
      {(s) => (
        <form className="row" onSubmit={(event) => { event.preventDefault(); save.submit(); }}>
          <span>{`${s.stock_quantity} in stock, ${s.reserved_quantity} reserved, ${s.available_quantity} available`}</span>
          <TextInput label="New stock" id={`stock-${listingId}`} value={quantity} onChange={setQuantity} hint="" error={save.error} type="number" />
          <Button variant="secondary" type="submit" busy={save.busy} disabled={quantity === ''}>Update stock</Button>
        </form>
      )}
    </ResourceView>
  );
}

// Screen SCR-12 "Publish, unpublish, update price and stock" (US-P1-04, US-P1-05): the seller's listings by status with their actions; unpublishing asks for a confirmation.
export function ListingsScreen({ services }) {
  const { api } = services;
  const [refresh, setRefresh] = useState(0);
  const [stockFor, setStockFor] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const act = useAction(async (run) => {
    await run();
    setConfirm(null);
    setRefresh(refresh + 1);
    return true;
  });
  const columns = [
    { key: 'title', label: 'Title', render: (l) => l.title || 'Untitled draft' },
    { key: 'status', label: 'Status', render: (l) => <StatusBadge status={l.status} /> },
    { key: 'price', label: 'Price', render: (l) => (l.price_minor === undefined ? 'Not set' : <PriceDisplay minor={l.price_minor} currency={l.currency} />) },
    { key: 'missing', label: 'Still missing', render: (l) => (l.missing_fields.length === 0 ? 'Nothing' : l.missing_fields.join(', ')) },
    {
      key: 'actions',
      label: 'Actions',
      render: (l) => (
        <span className="row">
          <a href={`#/listings/${encodeURIComponent(l.listing_id)}/fees`}>Price</a>
          <Button variant="text" onClick={() => setStockFor(l.listing_id)}>Stock</Button>
          {l.status === 'published' ? <Button variant="text" onClick={() => setConfirm(l)}>Unpublish</Button> : <Button variant="text" disabled={l.status === 'removed' || l.missing_fields.length > 0} onClick={() => act.submit(() => api.publishListing(l.listing_id, l.version))}>Publish</Button>}
        </span>
      ),
    },
  ];
  return (
    <Screen title="Publish, unpublish, update price and stock" data-screen="SCR-12">
      {act.error === '' ? null : <Alert kind="error">{act.error}</Alert>}
      <PagedTable
        load={(query) => api.listListings(query)}
        pageSize={PAGE_SIZE}
        columns={columns}
        rowKey={(l) => l.listing_id}
        caption="Your listings"
        empty={{ title: 'No listings yet', text: 'Create your first listing to start selling.', action: <a href="#/listings/new">Create a listing</a> }}
        deps={[refresh]}
      />
      {stockFor === null ? null : <StockEditor api={api} listingId={stockFor} onDone={() => { setStockFor(null); setRefresh(refresh + 1); }} />}
      {confirm === null ? null : (
        <Dialog title="Unpublish this listing" onCancel={() => setConfirm(null)}>
          <h2>Unpublish this listing?</h2>
          <p>{`${confirm.title} will leave browse and search. Past orders stay as they are.`}</p>
          <div className="row">
            <Button variant="danger" busy={act.busy} onClick={() => act.submit(() => api.unpublishListing(confirm.listing_id))}>Unpublish</Button>
            <Button variant="secondary" onClick={() => setConfirm(null)}>Keep it published</Button>
          </div>
        </Dialog>
      )}
    </Screen>
  );
}

function ShipForm({ api, order, onDone }) {
  const [form, setForm] = useState({ carrier: '', tracking: '' });
  const ship = useAction(async () => {
    const shipped = await api.createShipment(order.seller_order_id, { carrier: form.carrier, tracking_reference: form.tracking });
    onDone();
    return shipped;
  });
  return (
    <form className="row" onSubmit={(event) => { event.preventDefault(); ship.submit(); }}>
      <TextInput label="Carrier" id="carrier" value={form.carrier} onChange={(carrier) => setForm({ ...form, carrier })} hint="" error="" type="text" />
      <TextInput label="Tracking reference" id="tracking" value={form.tracking} onChange={(tracking) => setForm({ ...form, tracking })} hint="" error={ship.error} type="text" />
      <Button variant="primary" type="submit" busy={ship.busy} disabled={form.carrier === '' || form.tracking === ''}>Mark shipped</Button>
    </form>
  );
}

function SellerOrderDetail({ api, id, onShipped }) {
  const order = useResource(() => api.getSellerOrder(id), [id]);
  return (
    <ResourceView resource={order} isEmpty={() => false} empty={{ title: '', text: '' }} loadingLabel="Loading the order">
      {(o) => (
        <section aria-label={`Order ${o.order_number}`} className="card">
          <h2>{`Order ${o.order_number}`}</h2>
          <DataTable caption="Items" columns={[{ key: 't', label: 'Item', render: (l) => l.title }, { key: 'q', label: 'Quantity', render: (l) => l.quantity }, { key: 'p', label: 'Price', render: (l) => <PriceDisplay minor={l.unit_price_minor} currency={o.currency} /> }]} rows={o.lines} rowKey={(l) => l.listing_id} />
          <p>{`Deliver to ${o.delivery_address.recipient_name}, ${o.delivery_address.line1}, ${o.delivery_address.postal_code} ${o.delivery_address.city}`}</p>
          {o.status === 'paid' ? <ShipForm api={api} order={o} onDone={onShipped} /> : <p>{o.shipment === undefined ? `Status: ${o.status}` : `Shipped with ${o.shipment.carrier}, tracking reference ${o.shipment.tracking_reference}`}</p>}
        </section>
      )}
    </ResourceView>
  );
}

// Screen SCR-13 "See new orders and mark shipped" (US-P1-06, US-P1-07): the seller's orders with items and delivery address, and the shipment with carrier and tracking reference.
export function SellerOrdersScreen({ services }) {
  const { api } = services;
  const [selected, setSelected] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const columns = [
    { key: 'n', label: 'Order', render: (o) => o.order_number },
    { key: 's', label: 'Status', render: (o) => <StatusBadge status={o.status} /> },
    { key: 'd', label: 'Placed', render: (o) => formatDate(o.placed_at) },
    { key: 't', label: 'Total', render: (o) => <PriceDisplay minor={o.total_minor} currency={o.currency} /> },
    { key: 'a', label: 'Actions', render: (o) => <Button variant="text" onClick={() => setSelected(o.seller_order_id)}>{`Open ${o.order_number}`}</Button> },
  ];
  return (
    <Screen title="See new orders and mark shipped" data-screen="SCR-13">
      <PagedTable load={(query) => api.listSellerOrders(query)} pageSize={PAGE_SIZE} columns={columns} rowKey={(o) => o.seller_order_id} caption="Your orders" empty={{ title: 'No orders yet', text: 'New orders appear here as soon as a customer has paid.' }} deps={[refresh]} />
      {selected === null ? null : <SellerOrderDetail api={api} id={selected} onShipped={() => { setSelected(null); setRefresh(refresh + 1); }} />}
    </Screen>
  );
}

function RequestStatus({ api, id }) {
  const request = useResource(() => api.getRequest(id), [id]);
  return (
    <ResourceView resource={request} isEmpty={() => false} empty={{ title: '', text: '' }} loadingLabel="Loading the request">
      {(r) => <p role="status">{`${r.kind} on ${r.order_id}: ${r.status}${r.decision_reason === undefined ? '' : `, ${r.decision_reason}`}`}</p>}
    </ResourceView>
  );
}

// Screen SCR-14 "Respond to a cancellation or return request" (US-P1-08): accept or decline with a reason; an accepted request triggers the refund.
export function SellerReturnsScreen({ services }) {
  const { api } = services;
  const [refresh, setRefresh] = useState(0);
  const [dialog, setDialog] = useState(null);
  const [viewing, setViewing] = useState(null);
  const decide = useAction(async (reason) => {
    await api.createRequestDecision(dialog.request.request_id, { decision: dialog.decision, reason });
    setDialog(null);
    setRefresh(refresh + 1);
    return true;
  });
  const columns = [
    { key: 'o', label: 'Order', render: (r) => r.order_id },
    { key: 'k', label: 'Request', render: (r) => r.kind },
    { key: 'r', label: 'Reason', render: (r) => r.reason },
    { key: 's', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'a',
      label: 'Actions',
      render: (r) => (
        <span className="row">
          <Button variant="text" onClick={() => setViewing(r.request_id)}>View</Button>
          {r.status === 'pending' ? <Button variant="primary" onClick={() => setDialog({ request: r, decision: 'accepted' })}>Accept</Button> : null}
          {r.status === 'pending' ? <Button variant="danger" onClick={() => setDialog({ request: r, decision: 'declined' })}>Decline</Button> : null}
        </span>
      ),
    },
  ];
  return (
    <Screen title="Respond to a cancellation or return request" data-screen="SCR-14">
      <PagedTable load={(query) => api.listRequests(query)} pageSize={PAGE_SIZE} columns={columns} rowKey={(r) => r.request_id} caption="Requests on your orders" empty={{ title: 'No requests', text: 'Cancellation and return requests of your customers appear here.' }} deps={[refresh]} />
      {viewing === null ? null : <RequestStatus api={api} id={viewing} />}
      {dialog === null ? null : (
        <ReasonDialog title={dialog.decision === 'accepted' ? 'Accept this request' : 'Decline this request'} confirmLabel={dialog.decision === 'accepted' ? 'Accept' : 'Decline'} minLength={1} busy={decide.busy} error={decide.error} onConfirm={decide.submit} onCancel={() => setDialog(null)} />
      )}
    </Screen>
  );
}

function StatementDetail({ api, id }) {
  const statement = useResource(() => api.getPayoutStatement(id), [id]);
  return (
    <ResourceView resource={statement} isEmpty={() => false} empty={{ title: '', text: '' }} loadingLabel="Loading the statement">
      {(s) => (
        <section aria-label={`Statement ${s.statement_id}`} className="stack">
          <DataTable
            caption={`Statement ${s.period_start} to ${s.period_end}`}
            columns={[
              { key: 'o', label: 'Order', render: (e) => e.order_number },
              { key: 'v', label: 'Order value', render: (e) => <PriceDisplay minor={e.order_value_minor} currency={s.currency} /> },
              { key: 'c', label: 'Commission', render: (e) => <PriceDisplay minor={e.commission_minor} currency={s.currency} /> },
              { key: 'd', label: 'Amount due', render: (e) => <PriceDisplay minor={e.amount_due_minor} currency={s.currency} /> },
              { key: 'p', label: 'Payout date', render: (e) => e.payout_date },
            ]}
            rows={s.entries}
            rowKey={(e) => e.order_id}
          />
          <p>Total due <PriceDisplay minor={s.total_due_minor} currency={s.currency} /></p>
        </section>
      )}
    </ResourceView>
  );
}

// Screen SCR-15 "View payout statement" (US-P1-09): the statements by month and, for one month, each order with the commission taken, the amount due and the payout date.
export function PayoutsScreen({ services }) {
  const { api } = services;
  const [selected, setSelected] = useState(null);
  const columns = [
    { key: 'p', label: 'Period', render: (s) => `${s.period_start} to ${s.period_end}` },
    { key: 'd', label: 'Total due', render: (s) => <PriceDisplay minor={s.total_due_minor} currency={s.currency} /> },
    { key: 'i', label: 'Issued', render: (s) => formatDate(s.issued_at) },
    { key: 'a', label: 'Actions', render: (s) => <Button variant="text" onClick={() => setSelected(s.statement_id)}>{`Open ${s.statement_id}`}</Button> },
  ];
  return (
    <Screen title="View payout statement" data-screen="SCR-15">
      <PagedTable load={(query) => api.listPayoutStatements(query)} pageSize={PAGE_SIZE} columns={columns} rowKey={(s) => s.statement_id} caption="Your payout statements" empty={{ title: 'No statements yet', text: 'Your first statement appears once an order has been paid.' }} deps={[]} />
      {selected === null ? null : <StatementDetail api={api} id={selected} />}
    </Screen>
  );
}
