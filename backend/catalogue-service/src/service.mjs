import { AlreadyExists, conflict, forbidden, notFound, ApiError } from './kernel/errors.mjs';
import { publishReliably } from './kernel/outbox.mjs';

// Catalogue Service algorithm (seller design): 1 the caller holds the seller role for listing changes or the operator role for categories and removals,
// 2 a draft is saved with the list of required fields still missing, 3 a photo link is issued only while the listing has fewer than 8 photos,
// 4 a listing is published only when no required field is missing, 5 a removal needs a reason of at least 10 characters (audit first) and hides the listing,
// 6 an operator adds a category with a unique name. A change is kept when an event cannot be published; the event waits in the outbox.
// Assumption (gap for the API Architect): the OpenAPI listing has no property for the extra fields of a category, so they are listed with the category but not stored on the listing.
export const MAX_PHOTOS = 8;
export const REQUIRED = ['title', 'description', 'category_id', 'price_minor', 'stock_quantity'];

const nameKey = (name) => name.trim().toLowerCase();

export function missingFields(listing) {
  const missing = REQUIRED.filter((f) => listing[f] === undefined);
  if (listing.photos.length === 0) missing.push('photos');
  return missing;
}

export function listingView(l) {
  const body = {
    listing_id: l.listing_id, seller_id: l.seller_id, status: l.status, version: l.version, missing_fields: missingFields(l),
    photos: l.photos.map((p) => ({ photo_id: p.photo_id, alt_text: p.alt_text, content_type: p.content_type, size_bytes: p.size_bytes, url: p.url })),
    created_at: l.created_at, updated_at: l.updated_at,
  };
  for (const f of ['title', 'description', 'category_id', 'price_minor', 'currency', 'stock_quantity', 'removal_reason']) if (l[f] !== undefined) body[f] = l[f];
  return body;
}

export function createCatalogueService(deps) {
  const { store, signer, directory, audit, clock, makeId, config } = deps;
  const now = () => clock().toISOString();

  // Step 1: a seller sees and changes only own listings; an operator may read any listing.
  async function ownListing(caller, listingId, { operatorMayRead } = {}) {
    const listing = await store.get('listings', listingId);
    if (!listing) throw notFound();
    const isOwner = listing.seller_id === caller.id;
    if (!isOwner && !(operatorMayRead && caller.roles.includes('operator'))) throw forbidden();
    return settlePhotos(listing);
  }

  // A photo is only a photo once its file is in the store. When a link is issued the photo waits in `pending_photos`; every read of the listing by its seller (or the
  // operator) moves the photos whose file has arrived to `photos`, keeps the ones still within their link time and drops the ones whose link ran out without a file,
  // so a failed or abandoned upload leaves no empty photo behind (finding 14).
  async function settlePhotos(listing) {
    const pending = listing.pending_photos || [];
    if (pending.length === 0) return listing;
    const arrived = [];
    const waiting = [];
    for (const photo of pending) {
      if (await signer.exists(`listings/${listing.listing_id}/${photo.photo_id}`)) arrived.push(photo);
      else if (now() < photo.link_expires_at) waiting.push(photo);
    }
    if (arrived.length === 0 && waiting.length === pending.length) return listing;
    const next = { ...listing, photos: [...listing.photos, ...arrived.map(({ link_expires_at: gone, ...photo }) => photo)], pending_photos: waiting };
    await store.set('listings', listing.listing_id, next);
    return next;
  }

  const announceChange = (l) => publishReliably(deps, 'listing-changed', { listing_id: l.listing_id, seller_id: l.seller_id, status: l.status, title: l.title, price_minor: l.price_minor, currency: l.currency, stock_quantity: l.stock_quantity });

  // Step 2: the draft is saved, the list of missing required fields is returned.
  async function createListing(caller, body) {
    const id = makeId('lst');
    const listing = { id, listing_id: id, seller_id: caller.id, status: 'draft', version: 1, photos: [], currency: config.currency, created_at: now(), updated_at: now(), ...body };
    await store.create('listings', id, listing);
    await announceChange(listing);
    return listingView(listing);
  }

  async function getListing(caller, listingId) {
    return listingView(await ownListing(caller, listingId, { operatorMayRead: true }));
  }

  function listQuery(caller, query) {
    const isOperator = caller.roles.includes('operator');
    if (!isOperator && query.seller_id !== undefined && query.seller_id !== caller.id) throw forbidden();
    const where = [];
    const seller = isOperator ? query.seller_id : caller.id;
    if (seller !== undefined) where.push(['seller_id', '==', seller]);
    if (query.status) where.push(['status', '==', query.status]);
    return { where, orderBy: [['updated_at', 'desc'], ['id', 'asc']] };
  }

  // A change needs the version the caller saw; a stale version is a conflict.
  async function updateListing(caller, listingId, body) {
    const { listing_version: version, ...changes } = body;
    const listing = await ownListing(caller, listingId);
    if (listing.status === 'removed') throw conflict('a removed listing cannot be changed');
    if (listing.version !== version) throw conflict('the listing changed since the version the caller saw');
    const next = { ...listing, ...changes, version: listing.version + 1, updated_at: now() };
    await store.set('listings', listingId, next);
    await announceChange(next);
    if (next.status === 'published') await announcePublished(next);
    return listingView(next);
  }

  // Step 3: a time-limited signed upload link, only while the listing has fewer than 8 photos; type and size are checked by the route and enforced again by the link.
  async function createPhoto(caller, listingId, body) {
    const listing = await ownListing(caller, listingId);
    if (listing.photos.length + (listing.pending_photos || []).length >= MAX_PHOTOS) throw conflict(`the listing already has ${MAX_PHOTOS} photos; the limit is ${MAX_PHOTOS}`);
    const photoId = makeId('pho');
    const objectPath = `listings/${listingId}/${photoId}`;
    const link = await signer.uploadUrl({ objectPath, contentType: body.content_type, maxBytes: 5242880, expiresInSeconds: config.photoLinkSeconds });
    const photo = { photo_id: photoId, alt_text: body.alt_text, content_type: body.content_type, size_bytes: body.size_bytes, url: `${config.imageBaseUrl}/${objectPath}`, file_name: body.file_name };
    await store.set('listings', listingId, { ...listing, pending_photos: [...(listing.pending_photos || []), { ...photo, link_expires_at: link.expires_at }], updated_at: now() });
    return { photo_id: photoId, upload_url: link.url, expires_at: link.expires_at };
  }

  // Step 4: publish only when no required field is missing; the seller of the token is an approved seller (the seller role is granted on approval).
  async function publish(caller, listingId, version) {
    const listing = await ownListing(caller, listingId);
    if (listing.status === 'removed') throw conflict('a removed listing cannot be published');
    if (listing.version !== version) throw conflict('the listing changed since the version the caller saw');
    const missing = missingFields(listing);
    if (missing.length > 0) throw new ApiError(409, 'The request conflicts with the current state of the resource', { detail: 'the listing is incomplete', errors: missing.map((field) => ({ field, message: 'is required before the listing can be published' })) });
    const next = { ...listing, status: 'published', version: listing.version + 1, published_at: now(), updated_at: now() };
    await store.set('listings', listingId, next);
    await announcePublished(next);
    return listingView(next);
  }

  async function announcePublished(l) {
    const contact = await directory.contactOf(l.seller_id);
    const category = await store.get('categories', l.category_id);
    await publishReliably(deps, 'listing-published', {
      listing_id: l.listing_id, seller_id: l.seller_id, seller_display_name: contact.display_name, title: l.title, description: l.description, category_id: l.category_id,
      category_name: category ? category.name : undefined, price_minor: l.price_minor, currency: l.currency, stock_quantity: l.stock_quantity,
      photos: l.photos.map((p) => ({ url: p.url, alt_text: p.alt_text })), published_at: l.published_at,
    });
  }

  // Unpublishing hides the listing from browse and search; past orders keep their own snapshot of the listing.
  async function unpublish(caller, listingId) {
    const listing = await ownListing(caller, listingId);
    if (listing.status !== 'published') return;
    await store.set('listings', listingId, { ...listing, status: 'unpublished', version: listing.version + 1, updated_at: now() });
    await publishReliably(deps, 'listing-unpublished', { listing_id: listingId, seller_id: listing.seller_id });
  }

  // Step 5: the audit entry comes first; if it cannot be written the removal is refused and the listing is unchanged.
  async function remove(caller, listingId, reason) {
    const listing = await store.get('listings', listingId);
    if (!listing) throw notFound();
    if (listing.status === 'removed') throw conflict('the listing is already removed');
    await audit.record({ action: 'listing_removed', subject_id: listingId, operator_id: caller.id, reason });
    const next = { ...listing, status: 'removed', removal_reason: reason, version: listing.version + 1, updated_at: now() };
    await store.set('listings', listingId, next);
    await publishReliably(deps, 'listing-removed', { listing_id: listingId, seller_id: listing.seller_id, title: listing.title, operator_id: caller.id, reason });
    return listingView(next);
  }

  // Step 6: a category with a unique name and its extra listing fields.
  async function createCategory({ name, display_order: order, extra_fields: extra }) {
    const id = makeId('cat');
    const category = { id, category_id: id, name: name.trim(), display_order: order === undefined ? 0 : order, extra_fields: extra === undefined ? [] : extra };
    try {
      await store.create('category_names', nameKey(name), { id: nameKey(name), category_id: id });
    } catch (err) {
      if (err instanceof AlreadyExists) throw conflict('a category with this name already exists');
      throw err;
    }
    await store.create('categories', id, category);
    return categoryView(category);
  }

  // The snapshot the Ordering Service takes of a published listing when it fills a cart or places an order (internal).
  async function snapshot(listingId) {
    const listing = await store.get('listings', listingId);
    if (!listing || listing.status !== 'published') throw notFound();
    const contact = await directory.contactOf(listing.seller_id);
    return { listing_id: listing.listing_id, seller_id: listing.seller_id, seller_name: contact.display_name, title: listing.title, price_minor: listing.price_minor, currency: listing.currency };
  }

  const categoryView = (c) => ({ category_id: c.category_id, name: c.name, display_order: c.display_order, extra_fields: c.extra_fields });

  return { createListing, getListing, listQuery, updateListing, createPhoto, publish, unpublish, remove, createCategory, categoryView, listingView, snapshot };
}
