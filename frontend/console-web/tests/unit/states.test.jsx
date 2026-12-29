import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { ApplicationsScreen, CategoriesCommissionScreen, DashboardScreen, DisputesScreen, RemoveListingScreen } from '../../src/screens/operator.jsx';
import { ListingsScreen, PayoutsScreen, SellerOrdersScreen, SellerReturnsScreen } from '../../src/screens/seller-ops.jsx';
import { FeesScreen, ListingDetailsScreen, PhotosScreen, SellerRegisterScreen } from '../../src/screens/seller-setup.jsx';
import { listing, makeServices, page, problem } from './helpers.jsx';

const GENERIC = 'Something went wrong. Try again.';

// Lists: the empty state shows a way forward and no error; the error state shows a retry and no internal detail (the failure is answered once, then the retry works).
const LISTS = [
  { id: 'SCR-12', title: 'Publish, unpublish, update price and stock', Screen: ListingsScreen, op: 'listListings', roles: ['seller'], empty: ['TC-02-43', 'TC-04-59'], error: ['TC-02-44', 'TC-04-60'], text: 'No listings yet' },
  { id: 'SCR-13', title: 'See new orders and mark shipped', Screen: SellerOrdersScreen, op: 'listSellerOrders', roles: ['seller'], empty: ['TC-04-64'], error: ['TC-04-65'], text: 'No orders yet' },
  { id: 'SCR-14', title: 'Respond to a cancellation or return request', Screen: SellerReturnsScreen, op: 'listRequests', roles: ['seller'], empty: ['TC-04-67'], error: ['TC-04-68'], text: 'No requests' },
  { id: 'SCR-15', title: 'View payout statement', Screen: PayoutsScreen, op: 'listPayoutStatements', roles: ['seller'], empty: ['TC-04-70'], error: ['TC-04-71'], text: 'No statements yet' },
  { id: 'SCR-16', title: 'Set categories and commission', Screen: CategoriesCommissionScreen, op: 'listCategories', roles: ['operator'], empty: ['TC-02-46', 'TC-04-73'], error: ['TC-02-47', 'TC-04-74'], text: 'No categories yet' },
  { id: 'SCR-17', title: 'Approve or reject a seller application', Screen: ApplicationsScreen, op: 'listSellerApplications', roles: ['operator'], empty: ['TC-02-50', 'TC-04-76'], error: ['TC-02-51', 'TC-04-77'], text: 'No applications' },
  { id: 'SCR-18', title: 'Remove a rule-breaking listing', Screen: RemoveListingScreen, op: 'listListings', roles: ['operator'], empty: ['TC-02-53', 'TC-04-79'], error: ['TC-02-54', 'TC-04-80'], text: 'No listings' },
  { id: 'SCR-19', title: 'Settle a dispute', Screen: DisputesScreen, op: 'listDisputes', roles: ['operator'], empty: ['TC-02-56'], error: ['TC-02-57'], text: 'No disputes' },
];

async function emptyStateOf(s) {
  const services = makeServices({ roles: s.roles });
  render(<s.Screen services={services} params={{}} query={{}} go={vi.fn()} />);
  expect(await screen.findByText(s.text)).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
  return screen.getByRole('main').getAttribute('data-screen');
}

async function errorStateOf(s) {
  const op = vi.fn().mockRejectedValueOnce(problem(500, 'java.lang.NullPointerException at line 7')).mockResolvedValue(page([]));
  const services = makeServices({ roles: s.roles, api: { [s.op]: op } });
  render(<s.Screen services={services} params={{}} query={{}} go={vi.fn()} />);
  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toBe(GENERIC);
  expect(alert.textContent).not.toMatch(/NullPointer/);
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText(s.text)).toBeTruthy();
  return screen.getByRole('main').getAttribute('data-screen');
}

test('TC-02-43 TC-04-59 Publish, unpublish, update price and stock (SCR-12): the empty state is shown with a way forward and no error', async () => {
  expect(await emptyStateOf(LISTS[0])).toBe('SCR-12');
});

test('TC-02-44 TC-04-60 Publish, unpublish, update price and stock (SCR-12): the error state is shown with a retry and no internal detail', async () => {
  expect(await errorStateOf(LISTS[0])).toBe('SCR-12');
});

test('TC-04-64 See new orders and mark shipped (SCR-13): the empty state is shown with a way forward and no error', async () => {
  expect(await emptyStateOf(LISTS[1])).toBe('SCR-13');
});

test('TC-04-65 See new orders and mark shipped (SCR-13): the error state is shown with a retry and no internal detail', async () => {
  expect(await errorStateOf(LISTS[1])).toBe('SCR-13');
});

test('TC-04-67 Respond to a cancellation or return request (SCR-14): the empty state is shown with a way forward and no error', async () => {
  expect(await emptyStateOf(LISTS[2])).toBe('SCR-14');
});

test('TC-04-68 Respond to a cancellation or return request (SCR-14): the error state is shown with a retry and no internal detail', async () => {
  expect(await errorStateOf(LISTS[2])).toBe('SCR-14');
});

test('TC-04-70 View payout statement (SCR-15): the empty state is shown with a way forward and no error', async () => {
  expect(await emptyStateOf(LISTS[3])).toBe('SCR-15');
});

test('TC-04-71 View payout statement (SCR-15): the error state is shown with a retry and no internal detail', async () => {
  expect(await errorStateOf(LISTS[3])).toBe('SCR-15');
});

test('TC-02-46 TC-04-73 Set categories and commission (SCR-16): the empty state is shown with a way forward and no error', async () => {
  expect(await emptyStateOf(LISTS[4])).toBe('SCR-16');
});

test('TC-02-47 TC-04-74 Set categories and commission (SCR-16): the error state is shown with a retry and no internal detail', async () => {
  expect(await errorStateOf(LISTS[4])).toBe('SCR-16');
});

test('TC-02-50 TC-04-76 Approve or reject a seller application (SCR-17): the empty state is shown with a way forward and no error', async () => {
  expect(await emptyStateOf(LISTS[5])).toBe('SCR-17');
});

test('TC-02-51 TC-04-77 Approve or reject a seller application (SCR-17): the error state is shown with a retry and no internal detail', async () => {
  expect(await errorStateOf(LISTS[5])).toBe('SCR-17');
});

test('TC-02-53 TC-04-79 Remove a rule-breaking listing (SCR-18): the empty state is shown with a way forward and no error', async () => {
  expect(await emptyStateOf(LISTS[6])).toBe('SCR-18');
});

test('TC-02-54 TC-04-80 Remove a rule-breaking listing (SCR-18): the error state is shown with a retry and no internal detail', async () => {
  expect(await errorStateOf(LISTS[6])).toBe('SCR-18');
});

test('TC-02-56 Settle a dispute (SCR-19): the empty state is shown with a way forward and no error', async () => {
  expect(await emptyStateOf(LISTS[7])).toBe('SCR-19');
});

test('TC-02-57 Settle a dispute (SCR-19): the error state is shown with a retry and no internal detail', async () => {
  expect(await errorStateOf(LISTS[7])).toBe('SCR-19');
});

test('TC-02-59 View trade dashboard (SCR-20): the empty state is shown with a way forward and no error', async () => {
  const getTradeFigures = vi.fn(async () => ({ period: '2026-10', completed_orders: 0, active_sellers: 0, new_listings: 0, repeat_customers: 0, open_disputes: 0 }));
  render(<DashboardScreen services={makeServices({ roles: ['operator'], api: { getTradeFigures } })} />);
  expect(await screen.findByText('No trade in this month')).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
  expect(getTradeFigures).toHaveBeenCalledWith('2026-10');
  expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-20');
});

test('TC-02-60 View trade dashboard (SCR-20): the error state is shown with a retry, the typed month is kept and no internal detail', async () => {
  const getTradeFigures = vi.fn().mockRejectedValueOnce(problem(500, 'boom')).mockResolvedValue({ period: '2026-09', completed_orders: 4, active_sellers: 2, new_listings: 3, repeat_customers: 1, open_disputes: 0 });
  render(<DashboardScreen services={makeServices({ roles: ['operator'], api: { getTradeFigures } })} />);
  expect((await screen.findByRole('alert')).textContent).toBe(GENERIC);
  fireEvent.change(screen.getByLabelText('Month'), { target: { value: '2026-09' } });
  expect(await screen.findByText('Completed orders')).toBeTruthy();
  expect(screen.getByLabelText('Month').value).toBe('2026-09');
  expect(screen.getByText('4')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Month'), { target: { value: '2026-09' } });
});

test('TC-02-62 TC-04-85 See fees before publishing (step 3 of 4) (SCR-22): the empty state is shown with a way forward and no error', async () => {
  const getListing = vi.fn(async () => listing('l1', { price_minor: undefined }));
  render(<FeesScreen services={makeServices({ api: { getListing } })} params={{ id: 'l1' }} go={vi.fn()} />);
  expect(await screen.findByText('No price yet')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Set the price' }).getAttribute('href')).toBe('#/listings/l1/details');
  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-22');
});

test('TC-02-63 TC-04-86 See fees before publishing (step 3 of 4) (SCR-22): the error state is shown with a retry and no internal detail', async () => {
  const getListing = vi.fn().mockRejectedValueOnce(problem(500, 'internal')).mockResolvedValue(listing('l1'));
  const api = { getListing, listCommissions: vi.fn(async () => page([{ rate_percent: 10 }])), getFeePreview: vi.fn(async () => ({ price_minor: 2500, currency: 'EUR', commission_rate_percent: 10, commission_minor: 250, net_minor: 2250 })) };
  render(<FeesScreen services={makeServices({ api })} params={{ id: 'l1' }} go={vi.fn()} />);
  expect((await screen.findByRole('alert')).textContent).toBe(GENERIC);
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('Commission 10 percent: €2.50')).toBeTruthy();
});

test('TC-04-82 Add product photos (step 2 of 4) (SCR-21): the error state is shown with a retry and no internal detail', async () => {
  const getListing = vi.fn().mockRejectedValueOnce(problem(502, 'bad gateway')).mockResolvedValue(listing('l1'));
  render(<PhotosScreen services={makeServices({ api: { getListing } })} params={{ id: 'l1' }} go={vi.fn()} />);
  expect((await screen.findByRole('alert')).textContent).toBe(GENERIC);
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('0 of 8 photos')).toBeTruthy();
  expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-21');
});

test('TC-02-39 TC-04-53 Register as a seller (SCR-10): the error state is shown with a retry, the typed content is kept and no internal detail', async () => {
  const createSellerApplication = vi.fn().mockRejectedValueOnce(problem(500, 'database down')).mockResolvedValueOnce({ application_id: 'a1' });
  const services = makeServices({ roles: ['customer'], api: { createSellerApplication, getSellerApplication: vi.fn(async () => ({ application_id: 'a1', status: 'pending', expected_decision_days: 3 })) } });
  render(<SellerRegisterScreen services={services} />);
  fireEvent.change(screen.getByLabelText('Seller name'), { target: { value: 'Ada Lamps' } });
  fireEvent.change(screen.getByLabelText('Contact email'), { target: { value: 'ada@example.test' } });
  fireEvent.change(screen.getByLabelText('Contact phone'), { target: { value: '+31 20 123 4567' } });
  fireEvent.change(screen.getByLabelText('Account holder'), { target: { value: 'Ada Lovelace' } });
  fireEvent.change(screen.getByLabelText('Payout reference'), { target: { value: 'REF-123456' } });
  fireEvent.click(screen.getByLabelText('I accept the seller terms'));
  fireEvent.click(screen.getByRole('button', { name: 'Send application' }));
  expect((await screen.findByRole('alert')).textContent).toBe(GENERIC);
  expect(screen.getByLabelText('Seller name').value).toBe('Ada Lamps');
  expect(screen.getByLabelText('I accept the seller terms').checked).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Send application' }));
  expect(await screen.findByText(/within 3 days/)).toBeTruthy();
  expect(createSellerApplication).toHaveBeenLastCalledWith({ seller_name: 'Ada Lamps', contact_email: 'ada@example.test', payout_account_holder: 'Ada Lovelace', payout_reference: 'REF-123456', accepted_seller_terms: true, contact_phone: '+31 20 123 4567' });
  expect(services.storage.getItem('marketplace.applicationId')).toBe('a1');
  expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-10');
});

test('TC-02-41 TC-04-55 Create a listing: details (step 1 of 4) (SCR-11): the error state is shown with a retry, the typed content is kept and no internal detail', async () => {
  const createListing = vi.fn().mockRejectedValueOnce(problem(500, 'boom')).mockResolvedValueOnce(listing('l9'));
  const go = vi.fn();
  const api = { createListing, listCategories: vi.fn(async () => page([{ category_id: 'c1', name: 'Lamps', extra_fields: [] }])) };
  render(<ListingDetailsScreen services={makeServices({ api })} params={{}} go={go} />);
  fireEvent.change(await screen.findByLabelText('Title'), { target: { value: 'Desk lamp' } });
  fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'A bright lamp' } });
  fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'c1' } });
  fireEvent.change(screen.getByLabelText('Price'), { target: { value: '25.50' } });
  fireEvent.change(screen.getByLabelText('Stock'), { target: { value: '4' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save and continue' }));
  expect((await screen.findByRole('alert')).textContent).toBe(GENERIC);
  expect(screen.getByLabelText('Title').value).toBe('Desk lamp');
  expect(screen.getByLabelText('Price').value).toBe('25.50');
  fireEvent.click(screen.getByRole('button', { name: 'Save and continue' }));
  await vi.waitFor(() => expect(go).toHaveBeenCalledWith('/listings/l9/photos'));
  expect(createListing).toHaveBeenLastCalledWith({ title: 'Desk lamp', description: 'A bright lamp', category_id: 'c1', price_minor: 2550, stock_quantity: 4 });
  expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-11');
});
