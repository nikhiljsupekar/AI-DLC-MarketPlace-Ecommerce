import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { ApplicationsScreen, CategoriesCommissionScreen, DashboardScreen, DisputesScreen, RemoveListingScreen } from '../../src/screens/operator.jsx';
import { listing, makeServices, page, problem } from './helpers.jsx';

const operator = (api) => makeServices({ roles: ['operator'], api });
const application = (over = {}) => ({ application_id: 'a1', account_id: 'acc1', seller_name: 'Ada Lamps', contact_email: 'ada@example.test', status: 'pending', expected_decision_days: 3, submitted_at: '2026-10-12T09:00:00Z', ...over });

// The dialog of an operator action: the confirm control stays disabled until the reason has at least 10 characters.
async function reasonIn(dialog, text) {
  const confirm = within(dialog).getAllByRole('button').find((b) => b.className.includes('btn-primary') || b.className.includes('btn-danger'));
  fireEvent.change(within(dialog).getByLabelText('Reason'), { target: { value: text } });
  return confirm;
}

describe('Console Web operator actions', () => {
  test('TC-01-17 TC-02-103 TC-04-141 Console Web step 4: for every operator action (reject, remove, settle, change commission) the dialog keeps the confirm control disabled until the reason has at least 10 characters', async () => {
    const api = {
      listSellerApplications: vi.fn(async () => page([application()])),
      listListings: vi.fn(async () => page([listing('l1', { status: 'published' })])),
      listDisputes: vi.fn(async () => page([{ dispute_id: 'd1', order_id: 'o1', status: 'open', opened_at: '2026-10-12T09:00:00Z' }])),
      getDispute: vi.fn(async () => ({ dispute_id: 'd1', order_id: 'o1', status: 'open', history: [{ at: '2026-10-10T09:00:00Z', event: 'order paid' }] })),
      getOrder: vi.fn(async () => ({ order_number: 'ORD-00000001', total_minor: 5000, currency: 'EUR' })),
      listCommissions: vi.fn(async () => page([])),
      listCategories: vi.fn(async () => page([])),
    };
    const checks = [
      [<ApplicationsScreen services={operator(api)} />, 'Reject', 'Reject this application'],
      [<RemoveListingScreen services={operator(api)} />, 'Remove Lamp l1', 'Remove this listing'],
      [<DisputesScreen services={operator(api)} />, 'Review o1', null],
    ];
    for (const [ui, open, title] of checks) {
      const { unmount } = render(ui);
      if (title === null) {
        fireEvent.click(await screen.findByRole('button', { name: open }));
        fireEvent.click(await screen.findByRole('button', { name: 'Reject' }));
      } else fireEvent.click(await screen.findByRole('button', { name: open }));
      const dialog = await screen.findByRole('dialog');
      const confirm = await reasonIn(dialog, '123456789');
      expect(confirm).toBeDisabled();
      expect(within(dialog).getByText(/At least 10 characters/)).toBeTruthy();
      await reasonIn(dialog, '1234567890');
      expect(confirm).not.toBeDisabled();
      unmount();
    }
    render(<CategoriesCommissionScreen services={operator(api)} />);
    fireEvent.change(await screen.findByLabelText('New rate in percent'), { target: { value: '12' } });
    fireEvent.click(screen.getByRole('button', { name: 'Change commission' }));
    const dialog = screen.getByRole('dialog', { name: 'Change the commission' });
    const confirm = await reasonIn(dialog, '123456789');
    expect(confirm).toBeDisabled();
    await reasonIn(dialog, '1234567890');
    expect(confirm).not.toBeDisabled();
  });

  test('TC-01-18 TC-02-104 TC-04-142 Console Web step 5: the action is sent to the API Entry and the result shows who did it and when', async () => {
    const createSellerApplicationDecision = vi.fn(async () => application({ status: 'approved', decided_at: '2026-10-14T10:20:00Z' }));
    const listSellerApplications = vi.fn(async () => page([application(), application({ application_id: 'a2', status: 'approved', seller_name: 'Bo Chairs' })]));
    const getSellerApplication = vi.fn(async () => application());
    render(<ApplicationsScreen services={operator({ listSellerApplications, createSellerApplicationDecision, getSellerApplication })} />);
    expect(await screen.findAllByRole('button', { name: 'Approve' })).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Review Ada Lamps' }));
    expect(await screen.findByText('Ada Lamps: pending, expected answer within 3 days')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    const dialog = screen.getByRole('dialog', { name: 'Approve this application' });
    fireEvent.change(within(dialog).getByLabelText('Reason'), { target: { value: 'Documents checked and complete' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Approve' }));
    expect(await screen.findByText('The application was approved. By user-1 on 2026-10-14 10:20.')).toBeTruthy();
    expect(createSellerApplicationDecision).toHaveBeenCalledWith('a1', { decision: 'approved', reason: 'Documents checked and complete' });
    await waitFor(() => expect(listSellerApplications).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('TC-01-20 TC-02-106 TC-04-144 Console Web failure handling: a failed request shows the error state and keeps the form content; a refused action shows the reason it was refused', async () => {
    const createSellerApplicationDecision = vi.fn().mockRejectedValueOnce(problem(503, 'audit store down')).mockRejectedValueOnce(problem(409, 'The application was already decided'));
    render(<ApplicationsScreen services={operator({ listSellerApplications: vi.fn(async () => page([application()])), createSellerApplicationDecision })} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Reject' }));
    const dialog = screen.getByRole('dialog', { name: 'Reject this application' });
    fireEvent.change(within(dialog).getByLabelText('Reason'), { target: { value: 'Payout details are incomplete' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Reject' }));
    expect((await within(dialog).findByRole('alert')).textContent).toBe('Something went wrong. Try again.');
    expect(within(dialog).getByLabelText('Reason').value).toBe('Payout details are incomplete');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Reject' }));
    expect(await within(dialog).findByText('The application was already decided')).toBeTruthy();
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('SCR-16 Set categories and commission', () => {
  test('COV-COP-1 categories show their extra fields, a new category is added and a duplicate is refused with the reason', async () => {
    const createCategory = vi.fn().mockResolvedValueOnce({}).mockRejectedValueOnce(problem(409, 'A category with this name already exists'));
    const listCategories = vi.fn(async () => page([{ category_id: 'c1', name: 'Lamps', extra_fields: [{ key: 'v', label: 'Voltage', kind: 'number', required: true }] }, { category_id: 'c2', name: 'Chairs', extra_fields: [] }]));
    render(<CategoriesCommissionScreen services={operator({ listCategories, createCategory, listCommissions: vi.fn(async () => page([])) })} />);
    expect(await screen.findByText('Voltage')).toBeTruthy();
    expect(screen.getByText('None')).toBeTruthy();
    expect(screen.getByText('No commission has been set yet.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add category' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('New category'), { target: { value: 'Rugs' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add category' }));
    await waitFor(() => expect(createCategory).toHaveBeenCalledWith({ name: 'Rugs' }));
    await waitFor(() => expect(screen.getByLabelText('New category').value).toBe(''));
    fireEvent.change(screen.getByLabelText('New category'), { target: { value: 'Lamps' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add category' }));
    expect(await screen.findByText('A category with this name already exists')).toBeTruthy();
  });

  test('COV-COP-2 the commission shows the current rate and the history; a change is sent with its reason and the result shows who and when', async () => {
    const createCommission = vi.fn(async () => ({ commission_id: 'com1', rate_percent: 12, reason: 'Pilot review', set_by: 'user-1', effective_from: '2026-10-14T10:20:00Z' }));
    const rates = [{ commission_id: 'com0', rate_percent: 10, reason: 'Pilot start', set_by: 'op-0', effective_from: '2026-10-01T09:00:00Z' }];
    const listCommissions = vi.fn(async () => page(rates));
    render(<CategoriesCommissionScreen services={operator({ listCategories: vi.fn(async () => page([])), listCommissions, createCommission })} />);
    expect(await screen.findByText('Current commission: 10 percent since 2026-10-01.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Change commission' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('New rate in percent'), { target: { value: '12' } });
    fireEvent.click(screen.getByRole('button', { name: 'Change commission' }));
    const dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText('Reason'), { target: { value: 'Pilot review of the rate' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Change commission' }));
    expect(await screen.findByText('The commission was changed. By user-1 on 2026-10-14 10:20.')).toBeTruthy();
    expect(createCommission).toHaveBeenCalledWith({ rate_percent: 12, reason: 'Pilot review of the rate' });
    await waitFor(() => expect(screen.getByLabelText('New rate in percent').value).toBe(''));
  });
});

describe('SCR-18 Remove a rule-breaking listing and SCR-19 Settle a dispute', () => {
  test('COV-COP-3 a removal is sent with its reason for the chosen listing and the status filter is sent to the server', async () => {
    const createListingRemoval = vi.fn(async () => listing('l1', { status: 'removed', updated_at: '2026-10-14T10:30:00Z' }));
    const listListings = vi.fn(async () => page([listing('l1', { status: 'published' }), listing('l2', { status: 'removed' })]));
    render(<RemoveListingScreen services={operator({ listListings, createListingRemoval })} />);
    expect(await screen.findByRole('button', { name: 'Remove Lamp l2' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Remove Lamp l1' }));
    const dialog = screen.getByRole('dialog', { name: 'Remove this listing' });
    fireEvent.change(within(dialog).getByLabelText('Reason'), { target: { value: 'Prohibited item reported' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Remove listing' }));
    expect(await screen.findByText('Lamp l1 was removed. By user-1 on 2026-10-14 10:30.')).toBeTruthy();
    expect(createListingRemoval).toHaveBeenCalledWith('l1', 'Prohibited item reported');
    fireEvent.change(screen.getByLabelText('Show listings'), { target: { value: 'draft' } });
    await waitFor(() => expect(listListings).toHaveBeenLastCalledWith({ page_size: 20, page_token: undefined, status: 'draft' }));
  });

  const open = { dispute_id: 'd1', order_id: 'o1', status: 'open', opened_at: '2026-10-12T09:00:00Z' };
  const detail = (over = {}) => ({ ...open, history: [{ at: '2026-10-10T09:00:00Z', event: 'order paid' }, { at: '2026-10-12T09:00:00Z', event: 'seller declined the request' }], ...over });
  const apiFor = (over = {}) => ({ listDisputes: vi.fn(async () => page([open])), getDispute: vi.fn(async () => detail()), getOrder: vi.fn(async () => ({ order_number: 'ORD-00000001', total_minor: 5000, currency: 'EUR' })), ...over });

  test('COV-COP-4 a dispute shows the order history before the decision; a refund with an amount is sent with the reason', async () => {
    const createDisputeDecision = vi.fn(async () => detail({ status: 'refunded', decided_at: '2026-10-14T10:40:00Z' }));
    render(<DisputesScreen services={operator(apiFor({ createDisputeDecision }))} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Review o1' }));
    expect(await screen.findByRole('heading', { name: 'Dispute on ORD-00000001' })).toBeTruthy();
    expect(screen.getByRole('list', { name: 'History of the order and the case' }).textContent).toContain('seller declined the request');
    fireEvent.change(screen.getByLabelText('Refund amount (optional, minor units)'), { target: { value: '3000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Refund' }));
    const dialog = screen.getByRole('dialog', { name: 'Refund this dispute' });
    fireEvent.change(within(dialog).getByLabelText('Reason'), { target: { value: 'The item was not as described' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Refund' }));
    expect(await screen.findByText('The dispute was settled by refund. By user-1 on 2026-10-14 10:40.')).toBeTruthy();
    expect(createDisputeDecision).toHaveBeenCalledWith('d1', { decision: 'refund', reason: 'The item was not as described', refund_amount_minor: 3000 });
  });

  test('COV-COP-5 a rejection carries no amount and a settled dispute shows its decision instead of the actions', async () => {
    const createDisputeDecision = vi.fn(async () => detail({ status: 'rejected', decided_at: '2026-10-14T10:41:00Z' }));
    const { unmount } = render(<DisputesScreen services={operator(apiFor({ createDisputeDecision }))} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Review o1' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Reject' }));
    const dialog = screen.getByRole('dialog', { name: 'Reject this dispute' });
    fireEvent.change(within(dialog).getByLabelText('Reason'), { target: { value: 'The item was as described' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Reject' }));
    await waitFor(() => expect(createDisputeDecision).toHaveBeenCalledWith('d1', { decision: 'reject', reason: 'The item was as described' }));
    unmount();
    render(<DisputesScreen services={operator(apiFor({ getDispute: vi.fn(async () => detail({ status: 'refunded', decision_reason: 'Refunded in full' })) }))} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Review o1' }));
    expect(await screen.findByText('Settled: refunded. Refunded in full')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Refund' })).toBeNull();
  });
});

describe('SCR-20 View trade dashboard', () => {
  test('COV-COP-6 the five counts of the month are shown as stat cards', async () => {
    const getTradeFigures = vi.fn(async () => ({ period: '2026-10', completed_orders: 12, active_sellers: 4, new_listings: 9, repeat_customers: 3, open_disputes: 1 }));
    render(<DashboardScreen services={operator({ getTradeFigures })} />);
    expect(await screen.findByText('Repeat customers')).toBeTruthy();
    for (const value of ['12', '4', '9', '3', '1']) expect(screen.getAllByText(value).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('term')).toHaveLength(5);
  });
});
