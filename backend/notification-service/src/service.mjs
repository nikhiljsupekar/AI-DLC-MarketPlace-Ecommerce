import { AlreadyExists, notFound, unavailable } from './kernel/errors.mjs';
import { uuidFrom } from './kernel/util.mjs';

// Notification Service algorithm (customer design): 1 pick the recipients of the event, 2 create one notification per event and recipient,
// 3 build the message from a template and hand it to the delivery channel through Cloud Tasks, 4 record delivered or failed and retry with back-off until 5 minutes have passed.
// On repeated failure the notification is marked failed and an alert is raised; screens never depend on notifications.
export const RETRY_WINDOW_MS = 5 * 60 * 1000;

// event type on the bus -> notification type, recipients taken from the event itself, and the template of the message.
const RULES = {
  'order-placed': {
    type: 'order_paid',
    recipients: (d) => d.seller_ids,
    subject: (d) => `New paid order ${d.order_number}`,
    message: (d) => `Order ${d.order_number} was paid. Prepare the shipment and enter the carrier and tracking reference.`,
  },
  'order-shipped': {
    type: 'order_shipped',
    recipients: (d) => [d.customer_id],
    subject: (d) => `Order ${d.order_number} has shipped`,
    message: (d) => `Your order ${d.order_number} has shipped with ${d.carrier}. Tracking reference: ${d.tracking_reference}.`,
  },
  'application-decided': {
    type: 'application_decided',
    recipients: (d) => [d.account_id],
    subject: (d) => `Your seller application was ${d.decision}`,
    message: (d) => `Your seller application was ${d.decision}. Reason: ${d.reason}`,
  },
  'listing-removed': {
    type: 'listing_removed',
    recipients: (d) => [d.seller_id],
    subject: (d) => `Your listing ${d.title} was removed`,
    message: (d) => `The operator removed your listing ${d.title}. Reason: ${d.reason}`,
  },
  'request-decided': {
    type: 'request_decided',
    recipients: (d) => [d.customer_id],
    subject: (d) => `Your ${d.kind} request was ${d.decision}`,
    message: (d) => `The seller ${d.decision} your ${d.kind} request for order ${d.order_number}. Reason: ${d.reason}`,
  },
  'dispute-decided': {
    type: 'dispute_decided',
    recipients: (d) => [d.customer_id, d.seller_id],
    subject: (d) => `The dispute for order ${d.order_number} was decided`,
    message: (d) => `The operator decided the dispute for order ${d.order_number}: ${d.decision}. Reason: ${d.reason}`,
  },
};

const view = (n) => {
  const body = { notification_id: n.notification_id, event_type: n.event_type, subject: n.subject, message: n.message, delivery_status: n.delivery_status, created_at: n.created_at };
  return { ...body, delivered_at: n.delivered_at || null };
};

export function createNotificationService(deps) {
  const { store, queue, channel, directory, clock, log } = deps;

  // Steps 1 to 3 for one event: one notification per event and recipient; a repeated event sends nothing twice.
  async function consume(event) {
    const rule = RULES[event.type];
    if (!rule) return false;
    for (const recipient of rule.recipients(event.data)) {
      const id = uuidFrom(`${event.event_id}:${recipient}`);
      const notification = { id, notification_id: id, recipient_id: recipient, event_type: rule.type, subject: rule.subject(event.data), message: rule.message(event.data), delivery_status: 'queued', created_at: clock().toISOString(), attempts: 0 };
      try {
        await store.create('notifications', id, notification);
      } catch (err) {
        if (err instanceof AlreadyExists) continue;
        throw err;
      }
      await enqueue(id);
    }
    return true;
  }

  // A task that cannot be queued leaves the notification queued; the scheduled sweep queues it again.
  async function enqueue(id) {
    try {
      await queue.enqueue(id);
      return true;
    } catch {
      log.warn('delivery task could not be queued', { operation: 'enqueue' });
      return false;
    }
  }

  // Step 4: deliver, record the outcome, and fail the notification only after the retry window has passed.
  async function deliver(id) {
    const notification = await store.get('notifications', id);
    if (!notification) throw notFound();
    if (notification.delivery_status !== 'queued') return { status: notification.delivery_status, retry: false };
    const attempts = notification.attempts + 1;
    try {
      const contact = await directory.contactOf(notification.recipient_id);
      await channel.send({ to: contact.email, subject: notification.subject, message: notification.message });
    } catch {
      if (clock().getTime() - Date.parse(notification.created_at) < RETRY_WINDOW_MS) {
        await store.set('notifications', id, { ...notification, attempts });
        throw unavailable('the message could not be delivered yet; it is retried with back-off');
      }
      await store.set('notifications', id, { ...notification, attempts, delivery_status: 'failed' });
      log.error('notification failed after the retry window', { operation: 'deliver', attempt: attempts });
      return { status: 'failed', retry: false };
    }
    await store.set('notifications', id, { ...notification, attempts, delivery_status: 'delivered', delivered_at: clock().toISOString() });
    return { status: 'delivered', retry: false };
  }

  // Queues the notifications whose delivery task was never created.
  async function sweepQueued() {
    const waiting = await store.list('notifications', { where: [['delivery_status', '==', 'queued']], orderBy: [['created_at', 'asc'], ['id', 'asc']], limit: 200 });
    let queued = 0;
    for (const n of waiting) if (await enqueue(n.id)) queued += 1;
    return queued;
  }

  function listQuery(caller, query) {
    const where = [['recipient_id', '==', caller.id]];
    if (query.delivery_status) where.push(['delivery_status', '==', query.delivery_status]);
    return { where, orderBy: [['created_at', 'desc'], ['id', 'asc']] };
  }

  return { consume, deliver, sweepQueued, listQuery, view };
}
