import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { ListingsScreen, PayoutsScreen, SellerOrdersScreen, SellerReturnsScreen } from '../../src/screens/seller-ops.jsx';
import { FeesScreen, ListingDetailsScreen, PhotosScreen, SellerRegisterScreen } from '../../src/screens/seller-setup.jsx';
import { listing, makeServices, page, problem } from './helpers.jsx';

const order = (over = {}) => ({ seller_order_id: 'so1', order_id: 'o1', order_number: 'ORD-00000001', status: 'paid', total_minor: 5000, currency: 'EUR', placed_at: '2026-10-10T09:00:00Z', lines: [{ listing_id: 'l1', title: 'Lamp', quantity: 2, unit_price_minor: 2500, line_total_minor: 5000 }], delivery_address: { recipient_name: 'Cy', line1: '1 Test Street', postal_code: '1000 AA', city: 'Testville' }, ...over });
const file = (over = {}) => new File(['x'], 'lamp.png', { type: 'image/png', ...over });

describe('SCR-10 and SCR-11 setup of a seller and a listing', () => {
  test('COV-CSE-1 a stored application shows its status, the expected answer and the reason once it is decided', async () => {
    const getSellerApplication = vi.fn().mockResolvedValueOnce({ application_id: 'a1', status: 'pending', expected_decision_days: 3 }).mockResolvedValueOnce({ application_id: 'a1', status: 'rejected', decision_reason: 'Payout details are incomplete' });
    const services = makeServices({ roles: ['customer'], api: { getSellerApplication } });
    services.storage.setItem('marketplace.applicationId', 'a1');
    const { unmount } = render(<SellerRegisterScreen services={services} />);
    expect(await screen.findByText(/answer within 3 days/)).toBeTruthy();
    unmount();
    render(<SellerRegisterScreen services={services} />);
    expect(await screen.findByText('Reason given: Payout details are incomplete')).toBeTruthy();
    expect(screen.queryByText(/answer within/)).toBeNull();
  });

  test('COV-CSE-2 an application without a phone number is sent without it', async () => {
    const createSellerApplication = vi.fn(async () => ({ application_id: 'a2' }));
    render(<SellerRegisterScreen services={makeServices({ roles: ['customer'], api: { createSellerApplication, getSellerApplication: vi.fn(async () => ({ application_id: 'a2', status: 'approved' })) } })} />);
    fireEvent.click(screen.getByRole('button', { name: 'Send application' }));
    expect(await screen.findByText('approved')).toBeTruthy();
    expect(createSellerApplication.mock.calls[0][0].contact_phone).toBeUndefined();
    expect(createSellerApplication.mock.calls[0][0].accepted_seller_terms).toBe(false);
  });

  test('COV-CSE-3 an existing listing is loaded into the form and saved with the version that was read', async () => {
    const updateListing = vi.fn(async () => listing('l1'));
    const go = vi.fn();
    const api = { getListing: vi.fn(async () => listing('l1', { version: 4 })), updateListing, listCategories: vi.fn(async () => page([{ category_id: 'c1', name: 'Lamps', extra_fields: [] }])) };
    render(<ListingDetailsScreen services={makeServices({ api })} params={{ id: 'l1' }} go={go} />);
    await waitFor(() => expect(screen.getByLabelText('Title').value).toBe('Lamp l1'));
    expect(screen.getByLabelText('Price').value).toBe('25');
    expect(screen.getByLabelText('Stock').value).toBe('3');
    fireEvent.click(screen.getByRole('button', { name: 'Save and continue' }));
    await waitFor(() => expect(go).toHaveBeenCalledWith('/listings/l1/photos'));
    expect(updateListing).toHaveBeenCalledWith('l1', { title: 'Lamp l1', description: 'A lamp', category_id: 'c1', price_minor: 2500, stock_quantity: 3, listing_version: 4 });
  });

  test('COV-CSE-4 a listing without price, stock and category is loaded with empty fields and saved with only what is filled in', async () => {
    const updateListing = vi.fn(async () => listing('l2'));
    const bare = listing('l2', { price_minor: undefined, stock_quantity: undefined, category_id: undefined, title: undefined, description: undefined });
    const api = { getListing: vi.fn(async () => bare), updateListing, listCategories: vi.fn(async () => page([])) };
    render(<ListingDetailsScreen services={makeServices({ api })} params={{ id: 'l2' }} go={vi.fn()} />);
    await waitFor(() => expect(screen.getByLabelText('Stock').value).toBe(''));
    fireEvent.click(screen.getByRole('button', { name: 'Save and continue' }));
    await waitFor(() => expect(updateListing).toHaveBeenCalledWith('l2', { title: '', description: '', listing_version: 1 }));
  });
});

describe('SCR-21 Add product photos', () => {
  const api = (over = {}) => ({ getListing: vi.fn(async () => listing('l1')), createListingPhoto: vi.fn(async () => ({ photo_id: 'ph1', upload_url: 'https://upload.example.test/x', expires_at: '2026-10-14T10:02:00Z' })), ...over });

  test('COV-CSE-21 the drop zone names the chosen picture with its size and shows a preview that is given back when the picture changes or the screen closes', async () => {
    const created = vi.fn((f) => `blob:preview-${f.name}`);
    const revoked = vi.fn();
    vi.stubGlobal('URL', Object.assign(function URLStub() {}, { createObjectURL: created, revokeObjectURL: revoked }));
    try {
      const view = render(<PhotosScreen services={makeServices({ api: api() })} params={{ id: 'l1' }} go={vi.fn()} />);
      await screen.findByText('0 of 8 photos');
      expect(screen.getByText('Drag a picture here, or click to choose one')).toBeTruthy();
      expect(screen.getByRole('progressbar', { name: 'Photos used' }).getAttribute('aria-valuenow')).toBe('0');
      expect(view.container.querySelector('.dropzone-preview')).toBeNull();
      fireEvent.change(screen.getByLabelText('Picture'), { target: { files: [file()] } });
      expect(screen.getByText('lamp.png (1 KB)')).toBeTruthy();
      expect(view.container.querySelector('.dropzone-preview').getAttribute('src')).toBe('blob:preview-lamp.png');
      fireEvent.change(screen.getByLabelText('Picture'), { target: { files: [new File(['y'], 'other.png', { type: 'image/png' })] } });
      expect(revoked).toHaveBeenCalledWith('blob:preview-lamp.png');
      expect(view.container.querySelector('.dropzone-preview').getAttribute('src')).toBe('blob:preview-other.png');
      fireEvent.change(screen.getByLabelText('Picture'), { target: { files: [] } });
      expect(view.container.querySelector('.dropzone-preview')).toBeNull();
      expect(screen.getByText('Drag a picture here, or click to choose one')).toBeTruthy();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  test('TC-01-19 TC-02-105 TC-04-143 Console Web step 6: after a photo is uploaded the listing preview shows all attached photos and their alternative text', async () => {
    const getListing = vi.fn().mockResolvedValueOnce(listing('l1')).mockResolvedValueOnce(listing('l1', { photos: [{ photo_id: 'ph1', alt_text: 'A desk lamp in the sun', url: 'https://i.example.test/1.png', content_type: 'image/png', size_bytes: 1 }] }));
    const services = makeServices({ api: api({ getListing }) });
    render(<PhotosScreen services={services} params={{ id: 'l1' }} go={vi.fn()} />);
    await screen.findByText('0 of 8 photos');
    expect(screen.getByRole('button', { name: 'Upload picture' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Picture'), { target: { files: [file()] } });
    fireEvent.change(screen.getByLabelText('Alternative text'), { target: { value: 'A desk lamp in the sun' } });
    fireEvent.click(screen.getByRole('button', { name: 'Upload picture' }));
    expect(await screen.findByText('1 of 8 photos')).toBeTruthy();
    expect(screen.getByAltText('A desk lamp in the sun').getAttribute('src')).toBe('https://i.example.test/1.png');
    expect(services.upload).toHaveBeenCalledWith('https://upload.example.test/x', expect.any(File));
    expect(services.api.createListingPhoto).toHaveBeenCalledWith('l1', { file_name: 'lamp.png', content_type: 'image/png', size_bytes: 1, alt_text: 'A desk lamp in the sun' });
  });

  test('COV-CSE-5 a picture of another type, a picture over 5 MB and a failed upload are refused with a reason and the typed text is kept', async () => {
    const services = makeServices({ api: api() });
    render(<PhotosScreen services={services} params={{ id: 'l1' }} go={vi.fn()} />);
    await screen.findByText('0 of 8 photos');
    fireEvent.change(screen.getByLabelText('Alternative text'), { target: { value: 'A lamp' } });
    fireEvent.change(screen.getByLabelText('Picture'), { target: { files: [file({ type: 'application/pdf' })] } });
    fireEvent.click(screen.getByRole('button', { name: 'Upload picture' }));
    expect(await screen.findByText('Use a JPEG, PNG or WebP picture.')).toBeTruthy();
    const big = file();
    Object.defineProperty(big, 'size', { value: 5242881 });
    fireEvent.change(screen.getByLabelText('Picture'), { target: { files: [big] } });
    fireEvent.click(screen.getByRole('button', { name: 'Upload picture' }));
    expect(await screen.findByText('The picture is larger than 5 MB.')).toBeTruthy();
    services.upload.mockResolvedValueOnce({ ok: false });
    fireEvent.change(screen.getByLabelText('Picture'), { target: { files: [file()] } });
    fireEvent.click(screen.getByRole('button', { name: 'Upload picture' }));
    expect(await screen.findByText('The picture could not be uploaded. Try again.')).toBeTruthy();
    expect(screen.getByLabelText('Alternative text').value).toBe('A lamp');
    fireEvent.change(screen.getByLabelText('Picture'), { target: { files: [] } });
    expect(screen.getByRole('button', { name: 'Upload picture' })).toBeDisabled();
  });

  test('COV-CSE-6 the ninth picture is not offered and the seller can continue to the fees', async () => {
    const photos = Array.from({ length: 8 }, (_, i) => ({ photo_id: `p${i}`, alt_text: `Photo ${i}`, url: `https://i.example.test/${i}.png` }));
    const go = vi.fn();
    render(<PhotosScreen services={makeServices({ api: api({ getListing: vi.fn(async () => listing('l1', { photos })) }) })} params={{ id: 'l1' }} go={go} />);
    await screen.findByText('8 of 8 photos');
    fireEvent.change(screen.getByLabelText('Picture'), { target: { files: [file()] } });
    fireEvent.change(screen.getByLabelText('Alternative text'), { target: { value: 'Ninth' } });
    expect(screen.getByRole('button', { name: 'Upload picture' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Continue to fees' }));
    expect(go).toHaveBeenCalledWith('/listings/l1/fees');
  });
});

describe('SCR-22 See fees before publishing', () => {
  test('COV-CSE-7 the price, the commission and what the seller receives are shown and a new price is saved with the version that was read', async () => {
    const getListing = vi.fn(async () => listing('l1', { version: 2 }));
    const updateListing = vi.fn(async () => listing('l1'));
    const getFeePreview = vi.fn(async (price) => ({ price_minor: price, currency: 'EUR', commission_rate_percent: 10, commission_minor: price / 10, net_minor: price - price / 10 }));
    const go = vi.fn();
    render(<FeesScreen services={makeServices({ api: { getListing, updateListing, getFeePreview, listCommissions: vi.fn(async () => page([{ rate_percent: 10 }])) } })} params={{ id: 'l1' }} go={go} />);
    expect(await screen.findByText('Price €25.00')).toBeTruthy();
    expect(screen.getByText('€22.50')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Update price' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Change the price'), { target: { value: '30' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update price' }));
    await waitFor(() => expect(updateListing).toHaveBeenCalledWith('l1', { price_minor: 3000, listing_version: 2 }));
    await waitFor(() => expect(getFeePreview).toHaveBeenCalledTimes(2));
    fireEvent.click(screen.getByRole('button', { name: 'Continue to publish' }));
    expect(go).toHaveBeenCalledWith('/listings');
  });

  test('COV-CSE-8 a refused price change names the reason', async () => {
    const api = { getListing: vi.fn(async () => listing('l1')), updateListing: vi.fn().mockRejectedValue(problem(409, 'The listing changed since the version the caller saw')), getFeePreview: vi.fn(async () => ({ price_minor: 2500, currency: 'EUR', commission_rate_percent: 10, commission_minor: 250, net_minor: 2250 })) };
    render(<FeesScreen services={makeServices({ api })} params={{ id: 'l1' }} go={vi.fn()} />);
    fireEvent.change(await screen.findByLabelText('Change the price'), { target: { value: '30' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update price' }));
    expect((await screen.findByText('The listing changed since the version the caller saw')).textContent).toBe('The listing changed since the version the caller saw');
  });
});

describe('SCR-12 Publish, unpublish, update price and stock', () => {
  const rows = [listing('l1', { status: 'draft', missing_fields: [] }), listing('l2', { status: 'published', missing_fields: [] }), listing('l3', { status: 'draft', missing_fields: ['photos'], price_minor: undefined, title: undefined }), listing('l4', { status: 'removed', missing_fields: [] })];

  test('COV-CSE-9 the listings are shown with status, price and what is still missing; a complete draft is published with its version', async () => {
    const publishListing = vi.fn(async () => ({}));
    const api = { listListings: vi.fn(async () => page(rows)), publishListing };
    render(<ListingsScreen services={makeServices({ api })} />);
    expect(await screen.findByText('Untitled draft')).toBeTruthy();
    expect(screen.getByText('Not set')).toBeTruthy();
    expect(screen.getByText('photos')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Publish' })[0]).not.toBeDisabled();
    expect(screen.getAllByRole('button', { name: 'Publish' })[1]).toBeDisabled();
    expect(screen.getAllByRole('button', { name: 'Publish' })[2]).toBeDisabled();
    fireEvent.click(screen.getAllByRole('button', { name: 'Publish' })[0]);
    await waitFor(() => expect(publishListing).toHaveBeenCalledWith('l1', 1));
    await waitFor(() => expect(api.listListings).toHaveBeenCalledTimes(2));
    expect(screen.getAllByRole('link', { name: 'Price' })[0].getAttribute('href')).toBe('#/listings/l1/fees');
  });

  test('COV-CSE-10 unpublishing asks for a confirmation first and can be cancelled or confirmed', async () => {
    const unpublishListing = vi.fn(async () => null);
    render(<ListingsScreen services={makeServices({ api: { listListings: vi.fn(async () => page(rows)), unpublishListing } })} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Unpublish' }));
    expect(screen.getByRole('dialog', { name: 'Unpublish this listing' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Keep it published' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(unpublishListing).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Unpublish' }));
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Unpublish' }));
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Enter' });
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Unpublish' }));
    await waitFor(() => expect(unpublishListing).toHaveBeenCalledWith('l2'));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  test('COV-CSE-11 a refused publication shows the reason', async () => {
    const publishListing = vi.fn().mockRejectedValue(problem(409, 'The listing is incomplete'));
    render(<ListingsScreen services={makeServices({ api: { listListings: vi.fn(async () => page(rows)), publishListing } })} />);
    fireEvent.click((await screen.findAllByRole('button', { name: 'Publish' }))[0]);
    expect((await screen.findByText('The listing is incomplete')).textContent).toBe('The listing is incomplete');
  });

  test('COV-CSE-12 the stock is shown with the reserved units, changed, and a refusal names the reason', async () => {
    const getStock = vi.fn(async () => ({ listing_id: 'l1', stock_quantity: 5, reserved_quantity: 3, available_quantity: 2 }));
    const updateStock = vi.fn().mockRejectedValueOnce(problem(409, 'The stock cannot be set below the 3 reserved units')).mockResolvedValueOnce({});
    render(<ListingsScreen services={makeServices({ api: { listListings: vi.fn(async () => page(rows)), getStock, updateStock } })} />);
    fireEvent.click((await screen.findAllByRole('button', { name: 'Stock' }))[0]);
    expect(await screen.findByText('5 in stock, 3 reserved, 2 available')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Update stock' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('New stock'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update stock' }));
    expect(await screen.findByText('The stock cannot be set below the 3 reserved units')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('New stock'), { target: { value: '6' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update stock' }));
    await waitFor(() => expect(updateStock).toHaveBeenLastCalledWith('l1', 6));
    await waitFor(() => expect(screen.queryByText('5 in stock, 3 reserved, 2 available')).toBeNull());
  });
});

describe('SCR-13, SCR-14 and SCR-15 orders, returns and payouts', () => {
  test('COV-CSE-13 a new order shows its items and delivery address and is marked shipped with carrier and tracking reference', async () => {
    const createShipment = vi.fn(async () => order({ status: 'shipped' }));
    const getSellerOrder = vi.fn(async () => order());
    render(<SellerOrdersScreen services={makeServices({ api: { listSellerOrders: vi.fn(async () => page([order()])), getSellerOrder, createShipment } })} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Open ORD-00000001' }));
    expect(await screen.findByText('Deliver to Cy, 1 Test Street, 1000 AA Testville')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Mark shipped' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Carrier'), { target: { value: 'PostCo' } });
    fireEvent.change(screen.getByLabelText('Tracking reference'), { target: { value: 'PC123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Mark shipped' }));
    await waitFor(() => expect(createShipment).toHaveBeenCalledWith('so1', { carrier: 'PostCo', tracking_reference: 'PC123' }));
    await waitFor(() => expect(screen.queryByText(/Deliver to/)).toBeNull());
  });

  test('COV-CSE-14 a shipped order shows its tracking reference and an order of another status shows the status', async () => {
    const shipped = order({ status: 'shipped', shipment: { carrier: 'PostCo', tracking_reference: 'PC123' } });
    const { unmount } = render(<SellerOrdersScreen services={makeServices({ api: { listSellerOrders: vi.fn(async () => page([order()])), getSellerOrder: vi.fn(async () => shipped) } })} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Open ORD-00000001' }));
    expect((await screen.findByText('Shipped with PostCo, tracking reference PC123')).textContent).toBe('Shipped with PostCo, tracking reference PC123');
    unmount();
    render(<SellerOrdersScreen services={makeServices({ api: { listSellerOrders: vi.fn(async () => page([order()])), getSellerOrder: vi.fn(async () => order({ status: 'cancelled' })) } })} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Open ORD-00000001' }));
    expect((await screen.findByText('Status: cancelled')).textContent).toBe('Status: cancelled');
  });

  test('COV-CSE-15 a refused shipment shows the reason and keeps the typed content', async () => {
    const createShipment = vi.fn().mockRejectedValue(problem(409, 'The seller order is not paid'));
    render(<SellerOrdersScreen services={makeServices({ api: { listSellerOrders: vi.fn(async () => page([order()])), getSellerOrder: vi.fn(async () => order()), createShipment } })} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Open ORD-00000001' }));
    fireEvent.change(await screen.findByLabelText('Carrier'), { target: { value: 'PostCo' } });
    fireEvent.change(screen.getByLabelText('Tracking reference'), { target: { value: 'PC1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Mark shipped' }));
    expect(await screen.findByText('The seller order is not paid')).toBeTruthy();
    expect(screen.getByLabelText('Carrier').value).toBe('PostCo');
  });

  const request = (over = {}) => ({ request_id: 'r1', order_id: 'o1', kind: 'return', reason: 'Does not fit', status: 'pending', created_at: '2026-10-12T09:00:00Z', ...over });

  test('COV-CSE-16 a request is accepted or declined with a reason; the decision is sent once and the list is read again', async () => {
    const createRequestDecision = vi.fn(async () => request({ status: 'declined' }));
    const listRequests = vi.fn(async () => page([request(), request({ request_id: 'r2', status: 'accepted' })]));
    render(<SellerReturnsScreen services={makeServices({ api: { listRequests, createRequestDecision, getRequest: vi.fn(async () => request({ status: 'declined', decision_reason: 'As described' })) } })} />);
    await screen.findAllByText('Does not fit');
    expect(screen.getAllByRole('button', { name: 'Decline' })).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Decline' }));
    const dialog = screen.getByRole('dialog', { name: 'Decline this request' });
    expect(within(dialog).getByRole('button', { name: 'Decline' })).toBeDisabled();
    fireEvent.change(within(dialog).getByLabelText('Reason'), { target: { value: 'The item was as described' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Decline' }));
    await waitFor(() => expect(createRequestDecision).toHaveBeenCalledWith('r1', { decision: 'declined', reason: 'The item was as described' }));
    await waitFor(() => expect(listRequests).toHaveBeenCalledTimes(2));
    fireEvent.click(screen.getAllByRole('button', { name: 'View' })[0]);
    expect(await screen.findByText('return on o1: declined, As described')).toBeTruthy();
  });

  test('COV-CSE-17 accepting a request uses its own dialog, a view without a reason shows only the status and a refusal stays in the dialog', async () => {
    const createRequestDecision = vi.fn().mockRejectedValue(problem(409, 'The request was already decided'));
    render(<SellerReturnsScreen services={makeServices({ api: { listRequests: vi.fn(async () => page([request()])), createRequestDecision, getRequest: vi.fn(async () => request()) } })} />);
    fireEvent.click(await screen.findByRole('button', { name: 'View' }));
    expect(await screen.findByText('return on o1: pending')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    const dialog = screen.getByRole('dialog', { name: 'Accept this request' });
    fireEvent.change(within(dialog).getByLabelText('Reason'), { target: { value: 'Within the period' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Accept' }));
    expect(await within(dialog).findByText('The request was already decided')).toBeTruthy();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('COV-CSE-18 the payout statements are listed by period and one opens with each order, the commission, the amount due and the payout date', async () => {
    const statement = { statement_id: '2026-10', seller_id: 'seller-a', period_start: '2026-10-01', period_end: '2026-10-31', currency: 'EUR', total_due_minor: 4500, issued_at: '2026-11-01T00:00:00Z', entries: [{ order_id: 'o1', order_number: 'ORD-00000001', order_value_minor: 5000, commission_minor: 500, amount_due_minor: 4500, payout_date: '2026-10-24' }] };
    render(<PayoutsScreen services={makeServices({ api: { listPayoutStatements: vi.fn(async () => page([statement])), getPayoutStatement: vi.fn(async () => statement) } })} />);
    expect(await screen.findByText('2026-10-01 to 2026-10-31')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Open 2026-10' }));
    expect(await screen.findByRole('region', { name: 'Statement 2026-10' })).toBeTruthy();
    expect(screen.getByText('2026-10-24')).toBeTruthy();
    expect(screen.getAllByText('€45.00').length).toBeGreaterThan(0);
  });
});

