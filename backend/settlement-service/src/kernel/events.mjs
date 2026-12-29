import { unavailable } from './errors.mjs';

// Domain events travel on the event bus (Pub/Sub): at least once, so every consumer must treat a repeat as one.
export function createPublisher({ pubsub, prefix, clock, makeId }) {
  return {
    async publish(type, data) {
      const event = { event_id: makeId('evt'), type, occurred_at: clock().toISOString(), data };
      try {
        await pubsub.topic(`${prefix}${type}`).publishMessage({ json: event });
      } catch {
        throw unavailable('the event could not be published');
      }
      return event;
    },
  };
}

// Test double and local stand-in: records what was published; `failing` makes the next publishes fail.
export function createMemoryPublisher({ clock, makeId }) {
  const published = [];
  const publisher = {
    published,
    failing: false,
    async publish(type, data) {
      if (publisher.failing) throw unavailable('the event could not be published');
      const event = { event_id: makeId('evt'), type, occurred_at: clock().toISOString(), data };
      published.push(event);
      return event;
    },
  };
  return publisher;
}

// A Pub/Sub push or CloudEvent message carries the event as base64 JSON.
export function decodeEvent(cloudEvent) {
  const encoded = cloudEvent.data.message.data;
  return JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
}
