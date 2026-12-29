import { useState } from 'react';
import { formatDate, formatDateTime } from '../shared/format.js';
import { Alert, Button, DataTable, PagedTable, ReasonDialog, ResourceView, Screen, Select, StatusBadge, TextInput, useAction } from '../shared/ui.jsx';
import { useResource } from '../shared/use-resource.js';

const PAGE_SIZE = 20;

// The result of an operator action: who did it and when (the audit record keeps it for 12 months).
function Done({ session, at, text }) {
  const who = session.claims().sub;
  return <Alert kind="success">{`${text} By ${who} on ${formatDateTime(at)}.`}</Alert>;
}

// An operator action: a dialog that asks for the reason, then the action; the dialog stays open with the refusal when the action is refused.
function useOperatorAction(run, { onDone }) {
  const [dialog, setDialog] = useState(null);
  const [done, setDone] = useState(null);
  const action = useAction(async (reason) => {
    const result = await run(dialog, reason);
    setDone({ result, text: dialog.text });
    setDialog(null);
    onDone();
    return result;
  });
  return { dialog, open: setDialog, close: () => setDialog(null), done, action };
}

function OperatorDialog({ operator }) {
  return operator.dialog === null ? null : (
    <ReasonDialog title={operator.dialog.title} confirmLabel={operator.dialog.confirm} busy={operator.action.busy} error={operator.action.error} onConfirm={operator.action.submit} onCancel={operator.close} />
  );
}

// Screen SCR-16 "Set categories and commission" (US-P3-01): categories with their extra fields and the commission rate with its history; a rate change asks for a reason.
export function CategoriesCommissionScreen({ services }) {
  const { api, session } = services;
  const [refresh, setRefresh] = useState(0);
  const [name, setName] = useState('');
  const [rate, setRate] = useState('');
  const categories = useResource(() => api.listCategories({ page_size: 100 }), [refresh]);
  const rates = useResource(() => api.listCommissions({ page_size: 1 }), [refresh]);
  const add = useAction(async () => {
    await api.createCategory({ name });
    setName('');
    setRefresh(refresh + 1);
    return true;
  });
  const operator = useOperatorAction((dialog, reason) => api.createCommission({ rate_percent: Number(dialog.rate), reason }), { onDone: () => { setRate(''); setRefresh(refresh + 1); } });
  return (
    <Screen title="Set categories and commission" data-screen="SCR-16">
      <section aria-label="Categories" className="stack">
        <ResourceView resource={categories} isEmpty={(page) => page.items.length === 0} empty={{ title: 'No categories yet', text: 'Add the first category so that sellers can list products.' }} loadingLabel="Loading categories">
          {(page) => (
            <DataTable caption="Categories" columns={[{ key: 'n', label: 'Name', render: (c) => c.name }, { key: 'f', label: 'Extra fields', render: (c) => (c.extra_fields.length === 0 ? 'None' : c.extra_fields.map((f) => f.label).join(', ')) }]} rows={page.items} rowKey={(c) => c.category_id} />
          )}
        </ResourceView>
        <form className="row" onSubmit={(event) => { event.preventDefault(); add.submit(); }}>
          <TextInput label="New category" id="category-name" value={name} onChange={setName} hint="The name must be unique" error={add.error} type="text" />
          <Button variant="primary" type="submit" busy={add.busy} disabled={name.trim() === ''}>Add category</Button>
        </form>
      </section>
      <section aria-label="Commission" className="stack">
        <ResourceView resource={rates} isEmpty={() => false} empty={{ title: '', text: '' }} loadingLabel="Loading the commission">
          {(page) => (
            <p>{page.items.length === 0 ? 'No commission has been set yet.' : `Current commission: ${page.items[0].rate_percent} percent since ${formatDate(page.items[0].effective_from)}.`}</p>
          )}
        </ResourceView>
        <form className="row" onSubmit={(event) => { event.preventDefault(); operator.open({ title: 'Change the commission', confirm: 'Change commission', text: 'The commission was changed.', rate }); }}>
          <TextInput label="New rate in percent" id="rate" value={rate} onChange={setRate} hint="From 0 to 100; it applies to orders created after the change" error="" type="number" />
          <Button variant="primary" type="submit" disabled={rate === ''}>Change commission</Button>
        </form>
        <OperatorDialog operator={operator} />
        {operator.done === null ? null : <Done session={session} at={operator.done.result.effective_from} text={operator.done.text} />}
        <PagedTable load={(query) => api.listCommissions(query)} pageSize={PAGE_SIZE} columns={[{ key: 'r', label: 'Rate', render: (c) => `${c.rate_percent} percent` }, { key: 'w', label: 'Reason', render: (c) => c.reason }, { key: 's', label: 'Set by', render: (c) => c.set_by }, { key: 'f', label: 'From', render: (c) => formatDate(c.effective_from) }]} rowKey={(c) => c.commission_id} caption="Commission history" empty={{ title: 'No changes yet', text: 'Changes of the commission appear here.' }} deps={[refresh]} />
      </section>
    </Screen>
  );
}

function ApplicationStatus({ api, id }) {
  const application = useResource(() => api.getSellerApplication(id), [id]);
  return (
    <ResourceView resource={application} isEmpty={() => false} empty={{ title: '', text: '' }} loadingLabel="Loading the application">
      {(a) => <p role="status">{`${a.seller_name}: ${a.status}, expected answer within ${a.expected_decision_days} days`}</p>}
    </ResourceView>
  );
}

// Screen SCR-17 "Approve or reject a seller application" (US-P3-02): pending applications first; the decision needs a reason of at least 10 characters.
export function ApplicationsScreen({ services }) {
  const { api, session } = services;
  const [refresh, setRefresh] = useState(0);
  const [viewing, setViewing] = useState(null);
  const operator = useOperatorAction((dialog, reason) => api.createSellerApplicationDecision(dialog.id, { decision: dialog.decision, reason }), { onDone: () => setRefresh(refresh + 1) });
  const columns = [
    { key: 'n', label: 'Seller', render: (a) => a.seller_name },
    { key: 'e', label: 'Contact', render: (a) => a.contact_email },
    { key: 's', label: 'Status', render: (a) => <StatusBadge status={a.status} /> },
    { key: 'd', label: 'Submitted', render: (a) => formatDate(a.submitted_at) },
    {
      key: 'a',
      label: 'Actions',
      render: (a) => (
        <span className="row">
          <Button variant="text" onClick={() => setViewing(a.application_id)}>{`Review ${a.seller_name}`}</Button>
          {a.status === 'pending' ? <Button variant="primary" onClick={() => operator.open({ id: a.application_id, decision: 'approved', title: 'Approve this application', confirm: 'Approve', text: 'The application was approved.' })}>Approve</Button> : null}
          {a.status === 'pending' ? <Button variant="danger" onClick={() => operator.open({ id: a.application_id, decision: 'rejected', title: 'Reject this application', confirm: 'Reject', text: 'The application was rejected.' })}>Reject</Button> : null}
        </span>
      ),
    },
  ];
  return (
    <Screen title="Approve or reject a seller application" data-screen="SCR-17">
      <PagedTable load={(query) => api.listSellerApplications(query)} pageSize={PAGE_SIZE} columns={columns} rowKey={(a) => a.application_id} caption="Seller applications, pending first" empty={{ title: 'No applications', text: 'New seller applications appear here.' }} deps={[refresh]} />
      {viewing === null ? null : <ApplicationStatus api={api} id={viewing} />}
      <OperatorDialog operator={operator} />
      {operator.done === null ? null : <Done session={session} at={operator.done.result.decided_at} text={operator.done.text} />}
    </Screen>
  );
}

// Screen SCR-18 "Remove a rule-breaking listing" (US-P3-03): any seller's listings; a removal needs a reason of at least 10 characters.
export function RemoveListingScreen({ services }) {
  const { api, session } = services;
  const [refresh, setRefresh] = useState(0);
  const [status, setStatus] = useState('published');
  const operator = useOperatorAction((dialog, reason) => api.createListingRemoval(dialog.id, reason), { onDone: () => setRefresh(refresh + 1) });
  const columns = [
    { key: 't', label: 'Title', render: (l) => l.title },
    { key: 's', label: 'Seller', render: (l) => l.seller_id },
    { key: 'st', label: 'Status', render: (l) => <StatusBadge status={l.status} /> },
    { key: 'a', label: 'Actions', render: (l) => <Button variant="danger" disabled={l.status === 'removed'} onClick={() => operator.open({ id: l.listing_id, title: 'Remove this listing', confirm: 'Remove listing', text: `${l.title} was removed.` })}>{`Remove ${l.title}`}</Button> },
  ];
  return (
    <Screen title="Remove a rule-breaking listing" data-screen="SCR-18">
      <Select label="Show listings" id="status" value={status} onChange={setStatus} options={[{ value: 'published', label: 'Published' }, { value: 'draft', label: 'Draft' }, { value: 'unpublished', label: 'Unpublished' }]} />
      <PagedTable load={(query) => api.listListings({ ...query, status })} pageSize={PAGE_SIZE} columns={columns} rowKey={(l) => l.listing_id} caption="Listings of all sellers" empty={{ title: 'No listings', text: 'There are no listings with this status.' }} deps={[refresh, status]} />
      <OperatorDialog operator={operator} />
      {operator.done === null ? null : <Done session={session} at={operator.done.result.updated_at} text={operator.done.text} />}
    </Screen>
  );
}

function DisputeDetail({ api, id, onDecide }) {
  const dispute = useResource(async () => {
    const d = await api.getDispute(id);
    return { d, order: await api.getOrder(d.order_id) };
  }, [id]);
  const [amount, setAmount] = useState('');
  return (
    <ResourceView resource={dispute} isEmpty={() => false} empty={{ title: '', text: '' }} loadingLabel="Loading the dispute">
      {({ d, order }) => (
        <section aria-label={`Dispute on ${order.order_number}`} className="card stack">
          <h2>{`Dispute on ${order.order_number}`}</h2>
          <p>{`Order total ${order.total_minor / 100} ${order.currency}`}</p>
          <ol aria-label="History of the order and the case">
            {d.history.map((h) => <li key={`${h.at}-${h.event}`}>{`${formatDateTime(h.at)} ${h.event}`}</li>)}
          </ol>
          {d.status === 'open' ? (
            <div className="row">
              <TextInput label="Refund amount (optional, minor units)" id="refund-amount" value={amount} onChange={setAmount} hint="Leave empty to refund the whole order" error="" type="number" />
              <Button variant="primary" onClick={() => onDecide({ id, decision: 'refund', amount, title: 'Refund this dispute', confirm: 'Refund', text: 'The dispute was settled by refund.' })}>Refund</Button>
              <Button variant="danger" onClick={() => onDecide({ id, decision: 'reject', amount: '', title: 'Reject this dispute', confirm: 'Reject', text: 'The dispute was rejected.' })}>Reject</Button>
            </div>
          ) : <p>{`Settled: ${d.status}. ${d.decision_reason}`}</p>}
        </section>
      )}
    </ResourceView>
  );
}

// Screen SCR-19 "Settle a dispute" (US-P3-04): the order history before the decision; refund or rejection with a reason of at least 10 characters.
export function DisputesScreen({ services }) {
  const { api, session } = services;
  const [refresh, setRefresh] = useState(0);
  const [viewing, setViewing] = useState(null);
  const operator = useOperatorAction((dialog, reason) => {
    const body = { decision: dialog.decision, reason };
    if (dialog.amount !== '') body.refund_amount_minor = Number(dialog.amount);
    return api.createDisputeDecision(dialog.id, body);
  }, { onDone: () => setRefresh(refresh + 1) });
  const columns = [
    { key: 'o', label: 'Order', render: (d) => d.order_id },
    { key: 's', label: 'Status', render: (d) => <StatusBadge status={d.status} /> },
    { key: 'd', label: 'Opened', render: (d) => formatDate(d.opened_at) },
    { key: 'a', label: 'Actions', render: (d) => <Button variant="text" onClick={() => setViewing(d.dispute_id)}>{`Review ${d.order_id}`}</Button> },
  ];
  return (
    <Screen title="Settle a dispute" data-screen="SCR-19">
      <PagedTable load={(query) => api.listDisputes(query)} pageSize={PAGE_SIZE} columns={columns} rowKey={(d) => d.dispute_id} caption="Disputed orders" empty={{ title: 'No disputes', text: 'Disputed orders appear here when a seller declines a request.' }} deps={[refresh]} />
      {viewing === null ? null : <DisputeDetail key={`${viewing}-${refresh}`} api={api} id={viewing} onDecide={operator.open} />}
      <OperatorDialog operator={operator} />
      {operator.done === null ? null : <Done session={session} at={operator.done.result.decided_at} text={operator.done.text} />}
    </Screen>
  );
}

const thisMonth = (now) => now().toISOString().slice(0, 7);

// Screen SCR-20 "View trade dashboard" (US-P3-05): the counts of completed orders, active sellers, new listings, repeat customers and open disputes for a month.
export function DashboardScreen({ services }) {
  const { api } = services;
  const [month, setMonth] = useState(thisMonth(services.now));
  const figures = useResource(() => api.getTradeFigures(month), [month]);
  const labels = [['completed_orders', 'Completed orders'], ['active_sellers', 'Active sellers'], ['new_listings', 'New listings'], ['repeat_customers', 'Repeat customers'], ['open_disputes', 'Open disputes']];
  return (
    <Screen title="View trade dashboard" data-screen="SCR-20">
      <TextInput label="Month" id="month" value={month} onChange={setMonth} hint="Year and month, for example 2026-10" error="" type="text" />
      <ResourceView resource={figures} isEmpty={(f) => labels.every(([key]) => f[key] === 0)} empty={{ title: 'No trade in this month', text: 'There were no orders, listings or disputes in this month.' }} loadingLabel="Loading the figures">
        {(f) => (
          <dl className="grid" aria-label="Trade figures">
            {labels.map(([key, label]) => (
              <div key={key} className="card" data-component="stat-card"><dt>{label}</dt><dd>{f[key]}</dd></div>
            ))}
          </dl>
        )}
      </ResourceView>
    </Screen>
  );
}
