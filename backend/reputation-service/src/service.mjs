import { AlreadyExists, conflict, forbidden } from './kernel/errors.mjs';
import { uuidFrom } from './kernel/util.mjs';
import { publishReliably } from './kernel/outbox.mjs';

// Reputation Service algorithm (customer design): 1 ask the Ordering Service whether the order is delivered and belongs to the caller,
// 2 refuse a second rating for the same order (the score is validated by the route), 3 store the rating, update the averages and publish a rating-submitted event.
// Assumption A-REP-1 (question for the Product Manager): a rating is given per order and counts for every seller and every product of the order.
const average = (sum, count) => Math.round((sum / count) * 100) / 100;

export function createReputationService(deps) {
  const { store, ordering, clock, log } = deps;

  const view = (id, aggregate) => {
    if (!aggregate) return { seller_id: id, rating_count: 0 };
    return { seller_id: id, rating_count: aggregate.rating_count, average_rating: average(aggregate.rating_sum, aggregate.rating_count) };
  };

  async function getReputation(sellerId) {
    return view(sellerId, await store.get('reputations', `seller:${sellerId}`));
  }

  // The average of a seller or product is recomputed from the stored ratings: used when the incremental update failed.
  async function recompute(kind, subject) {
    const ratings = await store.list('ratings', { where: [[kind === 'seller' ? 'seller_ids' : 'listing_ids', 'array-contains', subject]], orderBy: [['id', 'asc']] });
    const aggregate = { id: `${kind}:${subject}`, rating_sum: ratings.reduce((s, r) => s + r.score, 0), rating_count: ratings.length };
    await store.set('reputations', aggregate.id, aggregate);
    return aggregate;
  }

  async function updateAggregates(rating) {
    const keys = [...rating.seller_ids.map((id) => `seller:${id}`), ...rating.listing_ids.map((id) => `product:${id}`)];
    return store.transaction(async (tx) => {
      const out = [];
      for (const key of keys) {
        const current = (await tx.get('reputations', key)) || { id: key, rating_sum: 0, rating_count: 0 };
        const next = { ...current, rating_sum: current.rating_sum + rating.score, rating_count: current.rating_count + 1 };
        tx.set('reputations', key, next);
        out.push(next);
      }
      return out;
    });
  }

  async function createRating(caller, { order_id: orderId, score, comment }) {
    // Step 1: the order must be delivered and belong to the caller. An order the caller cannot see is not revealed.
    let order;
    try {
      order = await ordering.getOrder(orderId);
    } catch (err) {
      if (err.status === 404) throw forbidden();
      throw err;
    }
    if (order.customer_id !== caller.id) throw forbidden();
    if (order.status !== 'delivered') throw conflict('the order is not delivered yet and cannot be rated');
    // Step 2: one rating per order.
    const rating = { id: orderId, rating_id: uuidFrom(`rating:${orderId}`), order_id: orderId, customer_id: caller.id, seller_id: order.seller_ids[0], seller_ids: order.seller_ids, listing_ids: order.listing_ids, score, created_at: clock().toISOString() };
    if (comment !== undefined) rating.comment = comment;
    try {
      await store.create('ratings', orderId, rating);
    } catch (err) {
      if (err instanceof AlreadyExists) throw conflict('the order was already rated');
      throw err;
    }
    // Step 3: the rating is kept even when the averages cannot be updated; they are recomputed from the stored ratings.
    let aggregates = [];
    try {
      aggregates = await updateAggregates(rating);
    } catch {
      log.warn('average update failed; recomputing from stored ratings', { operation: 'createRating' });
      try {
        for (const id of rating.seller_ids) aggregates.push(await recompute('seller', id));
        for (const id of rating.listing_ids) aggregates.push(await recompute('product', id));
      } catch {
        log.error('average recompute failed; the rating is kept', { operation: 'createRating' });
      }
    }
    await publishReliably(deps, 'rating-submitted', {
      order_id: orderId,
      score,
      seller_ids: rating.seller_ids,
      listing_ids: rating.listing_ids,
      averages: aggregates.map((a) => ({ subject: a.id, average_rating: average(a.rating_sum, a.rating_count), rating_count: a.rating_count })),
    });
    const body = { rating_id: rating.rating_id, order_id: orderId, seller_id: rating.seller_id, score, created_at: rating.created_at };
    return comment === undefined ? body : { ...body, comment };
  }

  return { getReputation, createRating, recompute };
}
