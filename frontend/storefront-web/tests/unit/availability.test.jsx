import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { CheckoutScreen } from '../../src/screens/account-checkout.jsx';
import { CartScreen, hasGoneLines } from '../../src/screens/product-cart.jsx';
import { cartWith, line, makeServices } from './helpers.jsx';

const gone = { ...line('p1', 2), available: false };

describe('lines that cannot be bought any more', () => {
  test('COV-SAV-1 a cart with a gone line says so, locks its quantity, keeps Remove and holds back Check out', async () => {
    const deleteCartItem = vi.fn(async () => ({}));
    const api = { createCart: vi.fn(async () => cartWith([gone, { ...line('p2', 1), available: true }])), getCart: vi.fn(async () => cartWith([{ ...line('p2', 1), available: true }])), deleteCartItem };
    const { container } = render(<CartScreen services={makeServices({ api })} />);
    expect(await screen.findByText('No longer available')).toBeTruthy();
    expect(container.querySelector('.is-gone')).toBeTruthy();
    const quantities = screen.getAllByLabelText('Quantity');
    expect(quantities[0]).toBeDisabled();
    expect(quantities[1]).not.toBeDisabled();
    expect(screen.getByText('Remove the items that are no longer available to continue.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Check out' })).toBeDisabled();
    expect(screen.queryByRole('link', { name: 'Check out' })).toBeNull();
    fireEvent.click(screen.getAllByRole('button', { name: 'Remove' })[0]);
    expect(await screen.findByRole('link', { name: 'Check out' })).toBeTruthy();
    expect(screen.queryByText('No longer available')).toBeNull();
    expect(deleteCartItem).toHaveBeenCalledWith('cart1', 'i-p1');
  });

  test('COV-SAV-2 a cart whose lines can all be bought, or whose availability is unknown, offers Check out as a link', async () => {
    expect(hasGoneLines(cartWith([line('p1', 1)]))).toBe(false);
    expect(hasGoneLines(cartWith([{ ...line('p1', 1), available: true }]))).toBe(false);
    expect(hasGoneLines(cartWith([gone]))).toBe(true);
    render(<CartScreen services={makeServices({ api: { createCart: vi.fn(async () => cartWith([line('p1', 1)])) } })} />);
    expect(await screen.findByRole('link', { name: 'Check out' })).toBeTruthy();
    expect(screen.queryByText('No longer available')).toBeNull();
  });

  test('COV-SAV-3 the check out page holds back payment while a line is gone and points back to the cart', async () => {
    render(<CheckoutScreen services={makeServices({ api: { createCart: vi.fn(async () => cartWith([gone])) } })} />);
    expect(await screen.findByText(/no longer available\. /)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Go to the cart' }).getAttribute('href')).toBe('#/cart');
    expect(screen.getByRole('button', { name: 'Pay now' })).toBeDisabled();
  });

  test('COV-SAV-4 the check out page offers payment when every line can be bought', async () => {
    render(<CheckoutScreen services={makeServices({ api: { createCart: vi.fn(async () => cartWith([{ ...line('p1', 1), available: true }])) } })} />);
    expect(await screen.findByRole('button', { name: 'Pay now' })).not.toBeDisabled();
    expect(screen.queryByRole('link', { name: 'Go to the cart' })).toBeNull();
  });
});
