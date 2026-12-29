// A change is never undone because the event bus is down: the event waits in the outbox and a scheduled run publishes it later.
const OUTBOX = 'outbox';

export async function publishReliably({ store, publisher, log, clock, makeId }, type, data) {
  try {
    await publisher.publish(type, data);
    return true;
  } catch {
    const id = makeId('obx');
    await store.set(OUTBOX, id, { id, type, data: JSON.parse(JSON.stringify(data)), attempts: 1, created_at: clock().toISOString() });
    log.warn('event kept in the outbox', { event_type: type });
    return false;
  }
}

// Publishes the waiting events oldest first and stops at the first failure so the order is kept.
export async function flushOutbox({ store, publisher, log }) {
  const waiting = await store.list(OUTBOX, { where: [], orderBy: [['created_at', 'asc'], ['id', 'asc']], limit: 100 });
  let sent = 0;
  for (const entry of waiting) {
    try {
      await publisher.publish(entry.type, entry.data);
    } catch {
      await store.set(OUTBOX, entry.id, { ...entry, attempts: entry.attempts + 1 });
      log.warn('outbox event still waiting', { event_type: entry.type, attempt: entry.attempts + 1 });
      return sent;
    }
    await store.delete(OUTBOX, entry.id);
    sent += 1;
  }
  return sent;
}
