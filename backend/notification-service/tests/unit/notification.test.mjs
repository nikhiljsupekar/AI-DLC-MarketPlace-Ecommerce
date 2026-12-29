import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPorts, createHandler } from '../../src/handler.mjs';
import { createDirectoryPort, createEmailChannel, createTaskQueue } from '../../src/ports.mjs';
import { RETRY_WINDOW_MS } from '../../src/service.mjs';
import { uuidFrom } from '../../src/kernel/util.mjs';
import { INTERNAL, MISSING, NOW, SUB, WHO, call, memoryRuntime, uid } from './support.mjs';

function rig() {
  const queued = [];
  const sent = [];
  const state = { channelDown: false, queueDown: false, now: NOW };
  const ports = {
    queue: { enqueue: async (id) => { if (state.queueDown) throw new Error('queue down'); queued.push(id); } },
    channel: { send: async (m) => { if (state.channelDown) throw new Error('channel down'); sent.push(m); } },
    directory: { contactOf: async (id) => ({ email: `${id}@example.test` }) },
  };
  const runtime = memoryRuntime({ clock: () => new Date(state.now.getTime()) });
  return { runtime, queued, sent, state, ...createHandler(runtime, ports) };
}
const placed = { order_number: 'M-1001', seller_ids: ['bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2'], customer_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1' };
const shipped = { order_number: 'M-1001', customer_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', carrier: 'PostCo', tracking_reference: 'PC123' };
const event = (type, data, id = 'e1') => ({ event_id: id, type, occurred_at: NOW.toISOString(), data });
const nid = (eventId, recipient) => uuidFrom(`${eventId}:${recipient}`);
const deliver = (app, id) => call(app, 'POST', '/internal/v1/deliveries', { headers: INTERNAL, body: { notification_id: id } });

test('TC-01-33 TC-02-127 TC-03-126 TC-04-167 Notification Service step 1: picks the recipients of the event from the event itself', async () => {
  const { consume, runtime } = rig();
  await consume(event('order-placed', placed, 'p1'));
  await consume(event('order-shipped', shipped, 's1'));
  await consume(event('application-decided', { account_id: uid('a', 1), decision: 'approved', reason: 'Documents are complete' }, 'a1'));
  await consume(event('listing-removed', { seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', title: 'Lamp', reason: 'Prohibited item listed' }, 'l1'));
  await consume(event('request-decided', { customer_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', kind: 'return', decision: 'accepted', order_number: 'M-1001', reason: 'Within 14 days' }, 'r1'));
  await consume(event('dispute-decided', { customer_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', order_number: 'M-1001', decision: 'refund', reason: 'Item not as described' }, 'd1'));
  const all = await runtime.store.list('notifications', { where: [], orderBy: [['id', 'asc']] });
  assert.deepEqual(all.map((n) => [n.id, n.event_type]).sort(), [
    [nid('a1', uid('a', 1)), 'application_decided'], [nid('d1', SUB.customerA), 'dispute_decided'], [nid('d1', SUB.sellerA), 'dispute_decided'], [nid('l1', SUB.sellerA), 'listing_removed'],
    [nid('p1', SUB.sellerA), 'order_paid'], [nid('p1', SUB.sellerB), 'order_paid'], [nid('r1', SUB.customerA), 'request_decided'], [nid('s1', SUB.customerA), 'order_shipped'],
  ].sort());
  assert.equal(await consume(event('stock-changed', {}, 'x1')), false);
});

test('TC-01-34 TC-02-128 TC-03-127 TC-04-168 Notification Service step 2: creates one notification per event and recipient so a repeated event sends nothing twice', async () => {
  const { consume, runtime, queued } = rig();
  await consume(event('order-placed', placed, 'p1'));
  await consume(event('order-placed', placed, 'p1'));
  assert.equal(await runtime.store.count('notifications', []), 2);
  assert.deepEqual(queued, [nid('p1', SUB.sellerA), nid('p1', SUB.sellerB)]);
  await consume(event('order-placed', placed, 'p2'));
  assert.equal(await runtime.store.count('notifications', []), 4);
  runtime.store.create = async () => { throw new Error('store down'); };
  await assert.rejects(consume(event('order-placed', placed, 'p3')), /store down/);
});

test('TC-01-35 TC-02-129 TC-03-128 TC-04-169 Notification Service step 3: builds the message from a template with the reason or reference of the event and hands it to the delivery channel through the task queue', async () => {
  const { consume, runtime, queued } = rig();
  await consume(event('application-decided', { account_id: uid('a', 1), decision: 'rejected', reason: 'Payout details are incomplete' }, 'a1'));
  const stored = await runtime.store.get('notifications', nid('a1', uid('a', 1)));
  assert.equal(stored.subject, 'Your seller application was rejected');
  assert.equal(stored.message, 'Your seller application was rejected. Reason: Payout details are incomplete');
  assert.deepEqual(queued, [nid('a1', uid('a', 1))]);
  await consume(event('order-shipped', shipped, 's1'));
  assert.match((await runtime.store.get('notifications', nid('s1', SUB.customerA))).message, /shipped with PostCo\. Tracking reference: PC123\./);
  assert.match((await runtime.store.get('notifications', nid('a1', uid('a', 1)))).subject, /rejected/);
});

test('TC-01-36 TC-02-130 TC-03-129 TC-04-170 Notification Service step 4: records delivered or failed and retries with back-off until 5 minutes have passed', async () => {
  const { consume, app, runtime, sent, state } = rig();
  await consume(event('order-placed', placed, 'p1'));
  const ok = await deliver(app, nid('p1', SUB.sellerA));
  assert.deepEqual(ok.body, { status: 'delivered', retry: false });
  assert.deepEqual(sent, [{ to: `${SUB.sellerA}@example.test`, subject: 'New paid order M-1001', message: 'Order M-1001 was paid. Prepare the shipment and enter the carrier and tracking reference.' }]);
  assert.equal((await runtime.store.get('notifications', nid('p1', SUB.sellerA))).delivered_at, NOW.toISOString());
  assert.deepEqual((await deliver(app, nid('p1', SUB.sellerA))).body, { status: 'delivered', retry: false });
  assert.equal(sent.length, 1);
  state.channelDown = true;
  const retry = await deliver(app, nid('p1', SUB.sellerB));
  assert.equal(retry.status, 503);
  assert.equal((await runtime.store.get('notifications', nid('p1', SUB.sellerB))).delivery_status, 'queued');
  assert.equal((await runtime.store.get('notifications', nid('p1', SUB.sellerB))).attempts, 1);
  state.channelDown = false;
  assert.equal((await deliver(app, nid('p1', SUB.sellerB))).body.status, 'delivered');
  assert.equal((await deliver(app, MISSING)).status, 404);
});

test('TC-01-37 TC-02-131 TC-03-130 TC-04-171 Notification Service failure handling: after repeated failure the notification is marked failed and an alert is raised, and the event is never blocked', async () => {
  const { consume, app, runtime, state } = rig();
  state.queueDown = true;
  assert.equal(await consume(event('order-shipped', shipped, 's1')), true);
  assert.equal((await runtime.store.get('notifications', nid('s1', SUB.customerA))).delivery_status, 'queued');
  assert.equal(runtime.lines.some((l) => l.severity === 'WARNING' && l.operation === 'enqueue'), true);
  state.channelDown = true;
  state.now = new Date(NOW.getTime() + RETRY_WINDOW_MS - 1);
  assert.equal((await deliver(app, nid('s1', SUB.customerA))).status, 503);
  state.now = new Date(NOW.getTime() + RETRY_WINDOW_MS);
  const failed = await deliver(app, nid('s1', SUB.customerA));
  assert.deepEqual(failed.body, { status: 'failed', retry: false });
  assert.equal((await runtime.store.get('notifications', nid('s1', SUB.customerA))).delivery_status, 'failed');
  assert.equal(runtime.lines.some((l) => l.severity === 'ERROR' && l.operation === 'deliver' && l.attempt === 2), true);
  assert.deepEqual((await deliver(app, nid('s1', SUB.customerA))).body, { status: 'failed', retry: false });
});

test('COV-NOT-1 a seller, customer or operator lists only their own notifications, newest first, filtered by delivery status', async () => {
  const { consume, app, state } = rig();
  await consume(event('order-placed', placed, 'p1'));
  state.now = new Date(NOW.getTime() + 1000);
  await consume(event('listing-removed', { seller_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', title: 'Lamp', reason: 'Prohibited item listed' }, 'l1'));
  await deliver(app, nid('l1', SUB.sellerA));
  const mine = await call(app, 'GET', '/v1/notifications', { who: WHO.sellerA });
  assert.equal(mine.status, 200);
  assert.deepEqual(mine.body.items.map((n) => n.notification_id), [nid('l1', SUB.sellerA), nid('p1', SUB.sellerA)]);
  assert.equal(mine.body.items[0].delivered_at, '2026-10-14T10:00:01.000Z');
  assert.equal(mine.body.items[1].delivered_at, null);
  const queuedOnly = await call(app, 'GET', '/v1/notifications', { who: WHO.sellerA, query: { delivery_status: 'queued' } });
  assert.deepEqual(queuedOnly.body.items.map((n) => n.notification_id), [nid('p1', SUB.sellerA)]);
  const paged = await call(app, 'GET', '/v1/notifications', { who: WHO.sellerA, query: { page_size: '1' } });
  assert.ok(paged.body.next_page_token);
  assert.deepEqual((await call(app, 'GET', '/v1/notifications', { who: WHO.sellerB })).body.items.map((n) => n.notification_id), [nid('p1', SUB.sellerB)]);
  assert.deepEqual((await call(app, 'GET', '/v1/notifications', { who: WHO.operator })).body.items, []);
  assert.deepEqual((await call(app, 'GET', '/v1/notifications', { who: WHO.customerA })).body.items, []);
  assert.equal((await call(app, 'GET', '/v1/notifications', { who: WHO.agent })).status, 403);
  assert.equal((await call(app, 'GET', '/v1/notifications')).status, 401);
  assert.equal((await call(app, 'GET', '/v1/notifications', { who: WHO.sellerA, query: { delivery_status: 'sent' } })).status, 400);
  assert.equal((await call(app, 'POST', '/internal/v1/deliveries', { who: WHO.operator, body: { notification_id: 'x' } })).status, 401);
});

test('COV-NOT-2 the sweep queues notifications whose delivery task was never created', async () => {
  const { consume, sweep, queued, state } = rig();
  state.queueDown = true;
  await consume(event('order-placed', placed, 'p1'));
  assert.equal(await sweep(), 0);
  state.queueDown = false;
  assert.equal(await sweep(), 2);
  assert.deepEqual(queued, [nid('p1', SUB.sellerA), nid('p1', SUB.sellerB)]);
});

test('COV-NOT-3 the cloud ports: task queue, email channel and account directory', async () => {
  const tasks = [];
  const client = { createTask: async (t) => { tasks.push(t); } };
  const queue = createTaskQueue({ client, queuePath: 'projects/p/locations/l/queues/q', targetUrl: 'http://self', serviceAccountEmail: 'invoker@example.test' });
  await queue.enqueue('e 1:seller/a');
  assert.equal(tasks[0].task.name, 'projects/p/locations/l/queues/q/tasks/e_1_seller_a');
  assert.equal(tasks[0].task.httpRequest.url, 'http://self/internal/v1/deliveries');
  assert.deepEqual(JSON.parse(Buffer.from(tasks[0].task.httpRequest.body, 'base64').toString('utf8')), { notification_id: 'e 1:seller/a' });
  const duplicate = createTaskQueue({ client: { createTask: async () => { const e = new Error('exists'); e.code = 6; throw e; } }, queuePath: 'q', targetUrl: 'u', serviceAccountEmail: 'x' });
  await duplicate.enqueue('same');
  const broken = createTaskQueue({ client: { createTask: async () => { throw new Error('quota'); } }, queuePath: 'q', targetUrl: 'u', serviceAccountEmail: 'x' });
  await assert.rejects(broken.enqueue('n'), /quota/);
  const posted = [];
  const channel = createEmailChannel({ fetchImpl: async (url, init) => { posted.push([url, JSON.parse(init.body)]); return { ok: true }; }, gatewayUrl: 'http://mail' });
  await channel.send({ to: 'a@example.test', subject: 's', message: 'm' });
  assert.deepEqual(posted, [['http://mail', { to: 'a@example.test', subject: 's', message: 'm' }]]);
  await assert.rejects(createEmailChannel({ fetchImpl: async () => ({ ok: false }), gatewayUrl: 'x' }).send({}), (e) => e.status === 503);
  const directory = createDirectoryPort({ call: async (m, p) => ({ m, p }) });
  assert.deepEqual(await directory.contactOf('a/b'), { m: 'GET', p: '/internal/v1/accounts/a%2Fb/contact' });
});

test('COV-NOT-4 the production ports are built from the environment and the Cloud Tasks client', async () => {
  const made = [];
  class CloudTasksClient { constructor() { made.push('tasks'); } }
  const runtime = memoryRuntime({ env: { TASKS_QUEUE_PATH: 'q', SELF_BASE_URL: 'http://self', TASKS_INVOKER_EMAIL: 'i@x', EMAIL_GATEWAY_URL: 'http://mail', ACCOUNT_SERVICE_URL: 'http://acc' }, fetchImpl: async () => ({ ok: true }), clientFor: (url) => ({ call: async () => ({ url }) }) });
  const ports = await buildPorts(runtime, async () => ({ CloudTasksClient }));
  assert.deepEqual(made, ['tasks']);
  assert.deepEqual(await ports.directory.contactOf('x'), { url: 'http://acc' });
  assert.equal(typeof ports.queue.enqueue, 'function');
  assert.equal(typeof ports.channel.send, 'function');
});
