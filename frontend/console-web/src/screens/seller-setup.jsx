import { useEffect, useState } from 'react';
import { UserError } from '../shared/api-core.js';
import { formatMoney } from '../shared/format.js';
import { Alert, Button, PriceDisplay, ResourceView, Screen, Select, StatusBadge, TextInput, useAction } from '../shared/ui.jsx';
import { useResource } from '../shared/use-resource.js';

const APPLICATION_KEY = 'marketplace.applicationId';
const EMPTY_FORM = { seller_name: '', contact_email: '', contact_phone: '', payout_account_holder: '', payout_reference: '', terms: false };

function ApplicationStatus({ api, id }) {
  const status = useResource(() => api.getSellerApplication(id), [id]);
  return (
    <ResourceView resource={status} isEmpty={() => false} empty={{ title: '', text: '' }} loadingLabel="Loading your application">
      {(application) => (
        <section aria-label="Your application" className="stack">
          <p>Status <StatusBadge status={application.status} /></p>
          {application.status === 'pending' ? <Alert kind="info">{`Your application is with the operator. You can expect an answer within ${application.expected_decision_days} days.`}</Alert> : null}
          {application.decision_reason === undefined ? null : <p>{`Reason given: ${application.decision_reason}`}</p>}
        </section>
      )}
    </ResourceView>
  );
}

// Screen SCR-10 "Register as a seller" (US-P1-01): name, contact and payout details and the acceptance of the terms; afterwards the status and the expected approval time.
export function SellerRegisterScreen({ services }) {
  const { api, storage } = services;
  const [form, setForm] = useState(EMPTY_FORM);
  const [applicationId, setApplicationId] = useState(storage.getItem(APPLICATION_KEY));
  const set = (name) => (value) => setForm({ ...form, [name]: value });
  const submit = useAction(async () => {
    const body = { seller_name: form.seller_name, contact_email: form.contact_email, payout_account_holder: form.payout_account_holder, payout_reference: form.payout_reference, accepted_seller_terms: form.terms };
    if (form.contact_phone !== '') body.contact_phone = form.contact_phone;
    const created = await api.createSellerApplication(body);
    storage.setItem(APPLICATION_KEY, created.application_id);
    setApplicationId(created.application_id);
    return created;
  });
  if (applicationId !== null) {
    return (
      <Screen title="Register as a seller" data-screen="SCR-10">
        <ApplicationStatus api={api} id={applicationId} />
      </Screen>
    );
  }
  return (
    <Screen title="Register as a seller" data-screen="SCR-10">
      <form className="stack" onSubmit={(event) => { event.preventDefault(); submit.submit(); }}>
        <TextInput label="Seller name" id="seller_name" value={form.seller_name} onChange={set('seller_name')} hint="" error="" type="text" />
        <TextInput label="Contact email" id="contact_email" value={form.contact_email} onChange={set('contact_email')} hint="" error="" type="email" />
        <TextInput label="Contact phone" id="contact_phone" value={form.contact_phone} onChange={set('contact_phone')} hint="Optional" error="" type="tel" />
        <TextInput label="Account holder" id="holder" value={form.payout_account_holder} onChange={set('payout_account_holder')} hint="The name on the account that receives your payouts" error="" type="text" />
        <TextInput label="Payout reference" id="reference" value={form.payout_reference} onChange={set('payout_reference')} hint="At least 6 characters; stored encrypted" error="" type="text" />
        <label className="row" htmlFor="terms">
          <input id="terms" type="checkbox" checked={form.terms} onChange={(event) => set('terms')(event.target.checked)} />
          I accept the seller terms
        </label>
        {submit.error === '' ? null : <Alert kind="error">{submit.error}</Alert>}
        <Button variant="primary" type="submit" busy={submit.busy}>Send application</Button>
      </form>
    </Screen>
  );
}

const toMinor = (text) => Math.round(Number(text) * 100);
const fromMinor = (minor) => (minor === undefined ? '' : String(minor / 100));

// Screen SCR-11 "Create a listing: details" (step 1 of 4, US-P1-02): the draft is saved with the fields still missing listed; the categories come from data.
export function ListingDetailsScreen({ services, params, go }) {
  const { api } = services;
  const editing = params.id !== undefined;
  const [form, setForm] = useState({ title: '', description: '', category_id: '', price: '', stock: '' });
  const [loadedId, setLoadedId] = useState(null);
  const categories = useResource(() => api.listCategories({ page_size: 100 }), []);
  const listing = useResource(() => (editing ? api.getListing(params.id) : Promise.resolve(null)), [params.id]);
  if (listing.status === 'ready' && listing.data !== null && loadedId !== listing.data.listing_id) {
    const l = listing.data;
    setLoadedId(l.listing_id);
    setForm({ title: l.title || '', description: l.description || '', category_id: l.category_id || '', price: fromMinor(l.price_minor), stock: l.stock_quantity === undefined ? '' : String(l.stock_quantity) });
  }
  const set = (name) => (value) => setForm({ ...form, [name]: value });
  const save = useAction(async () => {
    const body = { title: form.title, description: form.description };
    if (form.category_id !== '') body.category_id = form.category_id;
    if (form.price !== '') body.price_minor = toMinor(form.price);
    if (form.stock !== '') body.stock_quantity = Number(form.stock);
    const saved = editing ? await api.updateListing(params.id, { ...body, listing_version: listing.data.version }) : await api.createListing(body);
    go(`/listings/${saved.listing_id}/photos`);
    return saved;
  });
  return (
    <Screen title="Create a listing: details (step 1 of 4)" data-screen="SCR-11">
      <ResourceView resource={categories} isEmpty={() => false} empty={{ title: '', text: '' }} loadingLabel="Loading categories">
        {(page) => (
          <form className="stack" onSubmit={(event) => { event.preventDefault(); save.submit(); }}>
            <TextInput label="Title" id="title" value={form.title} onChange={set('title')} hint="" error="" type="text" />
            <TextInput label="Description" id="description" value={form.description} onChange={set('description')} hint="" error="" multiline />
            <Select label="Category" id="category" value={form.category_id} onChange={set('category_id')} options={[{ value: '', label: 'Choose a category' }, ...page.items.map((c) => ({ value: c.category_id, label: c.name }))]} />
            <TextInput label="Price" id="price" value={form.price} onChange={set('price')} hint="In the currency of the marketplace" error="" type="number" />
            <TextInput label="Stock" id="stock" value={form.stock} onChange={set('stock')} hint="Units you can deliver" error="" type="number" />
            {save.error === '' ? null : <Alert kind="error">{save.error}</Alert>}
            <Button variant="primary" type="submit" busy={save.busy}>Save and continue</Button>
          </form>
        )}
      </ResourceView>
    </Screen>
  );
}

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
// A preview address for the picture the seller chose; it is given back when the picture changes or the screen closes (a browser without it shows no preview).
function useObjectUrl(file) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (file === null || typeof URL.createObjectURL !== 'function') {
      setUrl(null);
      return undefined;
    }
    const made = URL.createObjectURL(file);
    setUrl(made);
    return () => URL.revokeObjectURL(made);
  }, [file]);
  return url;
}

export const MAX_PHOTOS = 8;
export const MAX_BYTES = 5242880;

// Screen SCR-21 "Add product photos" (step 2 of 4, US-P1-03): up to 8 photos of an accepted type up to 5 MB, each with an alternative text, uploaded on a signed link.
export function PhotosScreen({ services, params, go }) {
  const { api, upload } = services;
  const [attempt, setAttempt] = useState(0);
  const listing = useResource(() => api.getListing(params.id), [params.id, attempt]);
  const [file, setFile] = useState(null);
  const [alt, setAlt] = useState('');
  const preview = useObjectUrl(file);
  const add = useAction(async () => {
    if (!TYPES.includes(file.type)) throw new UserError('Use a JPEG, PNG or WebP picture.');
    if (file.size > MAX_BYTES) throw new UserError('The picture is larger than 5 MB.');
    const link = await api.createListingPhoto(params.id, { file_name: file.name, content_type: file.type, size_bytes: file.size, alt_text: alt });
    const sent = await upload(link.upload_url, file);
    if (!sent.ok) throw new UserError('The picture could not be uploaded. Try again.');
    setFile(null);
    setAlt('');
    setAttempt(attempt + 1);
    return link;
  });
  return (
    <Screen title="Add product photos (step 2 of 4)" data-screen="SCR-21">
      <ResourceView resource={listing} isEmpty={() => false} empty={{ title: '', text: '' }} loadingLabel="Loading the listing">
        {(l) => (
          <div className="stack">
            <section aria-label="Listing preview" className="card">
              <h2>{l.title}</h2>
              <ul aria-label="Photos" className="photo-grid">
                {l.photos.map((p) => <li key={p.photo_id}><img src={p.url} alt={p.alt_text} width="120" height="120" /><span className="muted">{p.alt_text}</span></li>)}
              </ul>
              <div className="meter" role="progressbar" aria-label="Photos used" aria-valuemin="0" aria-valuemax={MAX_PHOTOS} aria-valuenow={l.photos.length}>
                <span style={{ width: `${(l.photos.length / MAX_PHOTOS) * 100}%` }} />
              </div>
              <p className="muted">{`${l.photos.length} of ${MAX_PHOTOS} photos`}</p>
            </section>
            <form className="stack" onSubmit={(event) => { event.preventDefault(); add.submit(); }}>
              <div className="field">
                <label htmlFor="photo">Picture</label>
                <div className={`dropzone${file === null ? '' : ' has-file'}`}>
                  <input id="photo" type="file" accept={TYPES.join(',')} onChange={(event) => setFile(event.target.files[0] || null)} />
                  {preview === null ? null : <img className="dropzone-preview" src={preview} alt="" />}
                  <p className="dropzone-text">{file === null ? 'Drag a picture here, or click to choose one' : `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`}</p>
                  <span className="muted">JPEG, PNG or WebP, up to 5 MB</span>
                </div>
              </div>
              <TextInput label="Alternative text" id="alt" value={alt} onChange={setAlt} hint="Describe the picture for people who cannot see it" error="" type="text" />
              {add.error === '' ? null : <Alert kind="error">{add.error}</Alert>}
              <div className="row">
                <Button variant="secondary" type="submit" busy={add.busy} disabled={file === null || alt.trim() === '' || l.photos.length >= MAX_PHOTOS}>Upload picture</Button>
                <Button variant="primary" onClick={() => go(`/listings/${params.id}/fees`)}>Continue to fees</Button>
              </div>
            </form>
          </div>
        )}
      </ResourceView>
    </Screen>
  );
}

// Screen SCR-22 "See fees before publishing" (step 3 of 4, US-P1-11): the price, the commission rate and what the seller receives per sale.
export function FeesScreen({ services, params, go }) {
  const { api } = services;
  const [price, setPrice] = useState('');
  const [version, setVersion] = useState(0);
  const view = useResource(async () => {
    const listing = await api.getListing(params.id);
    const rates = await api.listCommissions({ page_size: 1 });
    const preview = listing.price_minor === undefined ? null : await api.getFeePreview(listing.price_minor);
    return { listing, rates, preview };
  }, [params.id, version]);
  const save = useAction(async () => {
    await api.updateListing(params.id, { price_minor: toMinor(price), listing_version: view.data.listing.version });
    setVersion(version + 1);
    return true;
  });
  return (
    <Screen title="See fees before publishing (step 3 of 4)" data-screen="SCR-22">
      <ResourceView resource={view} isEmpty={(d) => d.preview === null} empty={{ title: 'No price yet', text: 'Set a price to see the fees before you publish.', action: <a href={`#/listings/${params.id}/details`}>Set the price</a> }} loadingLabel="Loading the fees">
        {(d) => (
          <div className="stack" data-component="fee-preview">
            <p>{`Price ${formatMoney(d.preview.price_minor, d.preview.currency)}`}</p>
            <p>{`Commission ${d.preview.commission_rate_percent} percent: ${formatMoney(d.preview.commission_minor, d.preview.currency)}`}</p>
            <p>You receive <PriceDisplay minor={d.preview.net_minor} currency={d.preview.currency} /> per sale.</p>
            <form className="row" onSubmit={(event) => { event.preventDefault(); save.submit(); }}>
              <TextInput label="Change the price" id="price" value={price} onChange={setPrice} hint="" error="" type="number" />
              <Button variant="secondary" type="submit" busy={save.busy} disabled={price === ''}>Update price</Button>
            </form>
            {save.error === '' ? null : <Alert kind="error">{save.error}</Alert>}
            <Button variant="primary" onClick={() => go('/listings')}>Continue to publish</Button>
          </div>
        )}
      </ResourceView>
    </Screen>
  );
}
