import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { OrdersScreen, RateScreen, ReturnScreen } from '../../src/screens/orders.jsx';
import { makeServices, order, problem } from './helpers.jsx';

const list = (items, extra = {}) => ({ items, ...extra });

describe('SCR-07 Track an order', () => {
  test('TC-03-59 Track an order: the empty state is shown with a way forward and no error', async () => {
    render(<OrdersScreen services={makeServices({ api: { listOrders: vi.fn(async () => list([])) } })} params={{}} />);
    expect(await screen.findByText('No orders yet')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Start shopping' })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-07');
  });

  test('TC-03-60 Track an order: the error state is shown with a retry and no internal detail', async () => {
    const listOrders = vi.fn().mockRejectedValueOnce(problem(500, 'internal failure 42')).mockResolvedValue(list([order()]));
    render(<OrdersScreen services={makeServices({ api: { listOrders } })} params={{}} />);
    expect((await screen.findByRole('alert')).textContent).toBe('Something went wrong. Try again.');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: 'ORD-00000001' })).toBeTruthy();
  });

  test('COV-SOR-1 the orders are listed with status, date and total, page by page', async () => {
    const listOrders = vi.fn(async (query) => (query.page_token === undefined ? list([order()], { next_page_token: 'n1' }) : list([order({ order_id: 'o2', order_number: 'ORD-00000002', status: 'paid' })])));
    render(<OrdersScreen services={makeServices({ api: { listOrders } })} params={{}} />);
    expect((await screen.findByText('2026-10-10')).textContent).toBe('2026-10-10');
    expect((screen.getByText('shipped')).textContent).toBe('shipped');
    expect((screen.getByText('€50.00')).textContent).toBe('€50.00');
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect((await screen.findByRole('link', { name: 'ORD-00000002' })).textContent).toBe('ORD-00000002');
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect((await screen.findByRole('link', { name: 'ORD-00000001' })).textContent).toBe('ORD-00000001');
  });

  test('COV-SOR-2 one order shows its items, tracking reference and history, and links to a return and, once delivered, to a rating', async () => {
    const getOrder = vi.fn().mockResolvedValueOnce(order()).mockResolvedValueOnce(order({ status: 'delivered' }));
    const services = makeServices({ api: { getOrder } });
    const { unmount } = render(<OrdersScreen services={services} params={{ id: 'o1' }} />);
    expect(await screen.findByRole('heading', { name: 'Order ORD-00000001' })).toBeTruthy();
    expect(screen.getByText('2 x Lamp l1')).toBeTruthy();
    expect(screen.getByText('Shipped with PostCo, tracking reference PC123')).toBeTruthy();
    expect(screen.getByRole('list', { name: 'Order history' }).textContent).toContain('shipped: 2026-10-11');
    expect(screen.getByRole('link', { name: 'Cancel or return' }).getAttribute('href')).toBe('#/orders/o1/return');
    expect(screen.queryByRole('link', { name: 'Rate this purchase' })).toBeNull();
    unmount();
    render(<OrdersScreen services={services} params={{ id: 'o1' }} />);
    expect((await screen.findByRole('link', { name: 'Rate this purchase' })).getAttribute('href')).toBe('#/orders/o1/rate');
  });

  test('COV-SOR-3 an order that cannot be read shows the error state', async () => {
    const services = makeServices({ api: { getOrder: vi.fn().mockRejectedValue(problem(404, 'The resource does not exist')) } });
    render(<OrdersScreen services={services} params={{ id: 'gone' }} />);
    expect((await screen.findByRole('alert')).textContent).toBe('The resource does not exist');
  });
});

describe('SCR-08 Request a cancellation or return', () => {
  test('TC-03-62 Request a cancellation or return: the error state is shown with the reason, the typed content is kept and no internal detail', async () => {
    const createRequest = vi.fn().mockRejectedValueOnce(problem(500, 'boom')).mockRejectedValueOnce(problem(409, 'The order was delivered more than 14 days ago; the return period has ended'));
    render(<ReturnScreen services={makeServices({ api: { createRequest, listRequests: vi.fn(async () => list([])) } })} params={{ id: 'o1' }} />);
    fireEvent.change(screen.getByLabelText('Reason'), { target: { value: 'The item does not fit' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
    expect((await screen.findAllByRole('alert'))[0].textContent).toBe('Something went wrong. Try again.');
    expect(screen.getByLabelText('Reason').value).toBe('The item does not fit');
    fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
    expect(await screen.findByText(/return period has ended/)).toBeTruthy();
    expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-08');
  });

  test('COV-SOR-4 a request is sent with its kind and reason and its status is shown with the earlier requests of the order', async () => {
    const earlier = { request_id: 'r0', order_id: 'o1', kind: 'return', status: 'declined', decision_reason: 'Worn out', reason: 'x', created_at: '2026-10-01T09:00:00Z' };
    const other = { request_id: 'r9', order_id: 'o9', kind: 'return', status: 'pending', reason: 'x', created_at: '2026-10-01T09:00:00Z' };
    const created = { request_id: 'r1', order_id: 'o1', kind: 'cancellation', status: 'pending', reason: 'Changed my mind', created_at: '2026-10-14T09:00:00Z' };
    const api = { listRequests: vi.fn(async () => list([earlier, other, created])), createRequest: vi.fn(async () => created), getRequest: vi.fn(async () => created) };
    render(<ReturnScreen services={makeServices({ api })} params={{ id: 'o1' }} />);
    expect(await screen.findByText(/Worn out/)).toBeTruthy();
    expect(screen.queryByText(/r9/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Send request' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('What do you want to do'), { target: { value: 'cancellation' } });
    fireEvent.change(screen.getByLabelText('Reason'), { target: { value: 'Changed my mind' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
    expect(await screen.findByText('Your request was sent to the seller.')).toBeTruthy();
    expect(api.createRequest).toHaveBeenCalledWith({ order_id: 'o1', kind: 'cancellation', reason: 'Changed my mind' });
    expect(screen.getByRole('list', { name: 'Requests on this order' }).querySelectorAll('li')).toHaveLength(2);
  });

  test('COV-SOR-5 an order without requests shows the empty list text and a failed list the error state', async () => {
    const empty = makeServices({ api: { listRequests: vi.fn(async () => list([{ request_id: 'r9', order_id: 'o9', kind: 'return', status: 'pending', reason: 'x', created_at: '2026-10-01T09:00:00Z' }])) } });
    const { unmount } = render(<ReturnScreen services={empty} params={{ id: 'o1' }} />);
    expect((await screen.findByText('No requests yet')).textContent).toBe('No requests yet');
    unmount();
    render(<ReturnScreen services={makeServices({ api: { listRequests: vi.fn().mockRejectedValue(problem(503, 'x')) } })} params={{ id: 'o1' }} />);
    expect((await screen.findByRole('button', { name: 'Try again' })).textContent).toBe('Try again');
  });
});

describe('SCR-09 Rate a purchase', () => {
  test('TC-03-64 Rate a purchase: the error state is shown with the reason, the typed content is kept and no internal detail', async () => {
    const createRating = vi.fn().mockRejectedValueOnce(problem(502, 'bad gateway')).mockRejectedValueOnce(problem(409, 'The order is not delivered or was already rated'));
    render(<RateScreen services={makeServices({ api: { createRating } })} params={{ id: 'o1' }} />);
    fireEvent.change(screen.getByLabelText('Comment'), { target: { value: 'Great lamp' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send rating' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Something went wrong. Try again.');
    expect(screen.getByLabelText('Comment').value).toBe('Great lamp');
    fireEvent.click(screen.getByRole('button', { name: 'Send rating' }));
    expect(await screen.findByText('The order is not delivered or was already rated')).toBeTruthy();
    expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-09');
  });

  test('COV-SOR-6 a rating from 1 to 5 with an optional comment is sent for the order', async () => {
    const createRating = vi.fn(async () => ({ rating_id: 'rat1' }));
    render(<RateScreen services={makeServices({ api: { createRating } })} params={{ id: 'o1' }} />);
    fireEvent.change(screen.getByLabelText('Rating'), { target: { value: '4' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send rating' }));
    expect(await screen.findByText('Thank you for rating this purchase.')).toBeTruthy();
    expect(createRating).toHaveBeenCalledWith({ order_id: 'o1', score: 4 });
    fireEvent.change(screen.getByLabelText('Comment'), { target: { value: 'Nice' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send rating' }));
    await vi.waitFor(() => expect(createRating).toHaveBeenLastCalledWith({ order_id: 'o1', score: 4, comment: 'Nice' }));
  });
});
