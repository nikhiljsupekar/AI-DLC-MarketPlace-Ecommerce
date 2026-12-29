import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryStore } from '../../../src/kernel/memory-store.mjs';
import { createMemoryPublisher } from '../../../src/kernel/events.mjs';
import { createLogger } from '../../../src/kernel/log.mjs';
import { flushOutbox, publishReliably } from '../../../src/kernel/outbox.mjs';
import { fixedClock, sequence } from '../support.mjs';

function rig() {
  const makeId = sequence();
  const lines = [];
  const publisher = createMemoryPublisher({ clock: fixedClock, makeId });
  const deps = { store: createMemoryStore(), publisher, log: createLogger('svc', (l) => lines.push(JSON.parse(l))), clock: fixedClock, makeId };
  return { deps, publisher, lines };
}

test('COV-KOB-1 kernel outbox: an event that cannot be published waits and is published later in order', async () => {
  const { deps, publisher, lines } = rig();
  assert.equal(await publishReliably(deps, 'a', { n: 1 }), true);
  publisher.failing = true;
  assert.equal(await publishReliably(deps, 'b', { n: 2 }), false);
  assert.equal(await publishReliably(deps, 'c', { n: 3, missing: undefined }), false);
  assert.deepEqual((await deps.store.list('outbox', { where: [], orderBy: [['id', 'desc']], limit: 1 }))[0].data, { n: 3 });
  assert.equal(publisher.published.length, 1);
  assert.equal(lines.filter((l) => l.severity === 'WARNING').length, 2);
  assert.equal(await flushOutbox(deps), 0);
  assert.equal((await deps.store.list('outbox', { where: [], orderBy: [['id', 'asc']] }))[0].attempts, 2);
  publisher.failing = false;
  assert.equal(await flushOutbox(deps), 2);
  assert.deepEqual(publisher.published.map((e) => e.type), ['a', 'b', 'c']);
  assert.equal(await deps.store.count('outbox', []), 0);
  assert.equal(await flushOutbox(deps), 0);
});
