import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { App } from '../../src/App.jsx';
import { announceAdded, announceCount, readCount, useCartCount } from '../../src/cart-count.js';
import { ProductCards, SiteHeader } from '../../src/components.jsx';
import { CategoryScreen } from '../../src/screens/browse.jsx';
import { CartScreen, ProductScreen } from '../../src/screens/product-cart.jsx';
import { cartWith, line, makeServices, product } from './helpers.jsx';

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
});
afterEach(() => vi.restoreAllMocks());

describe('cart count', () => {
  test('COV-SSH-20 the count is read from the visit, is zero when nothing was kept and a browser that refuses storage still works', () => {
    expect(readCount()).toBe(0);
    sessionStorage.setItem('cart-count', '4');
    expect(readCount()).toBe(4);
    expect(readCount(() => { throw new Error('blocked'); })).toBe(0);
    sessionStorage.setItem('cart-count', 'many');
    expect(readCount()).toBe(0);
  });

  test('COV-SSH-21 announcing a count keeps it and tells the header; adding adds to what was there; a refused storage still tells the header', () => {
    const heard = [];
    const listener = (event) => heard.push(event.detail);
    window.addEventListener('cart-count', listener);
    announceCount(2);
    expect(sessionStorage.getItem('cart-count')).toBe('2');
    announceAdded(3);
    expect(sessionStorage.getItem('cart-count')).toBe('5');
    announceCount(7, () => { throw new Error('blocked'); });
    window.removeEventListener('cart-count', listener);
    expect(heard).toEqual([2, 5, 7]);
  });

  test('COV-SSH-22 the header follows the count and counts the changes so the badge can pop again', () => {
    sessionStorage.setItem('cart-count', '1');
    const { result, unmount } = renderHook(() => useCartCount());
    expect(result.current).toEqual([1, 0]);
    act(() => announceCount(3));
    expect(result.current).toEqual([3, 1]);
    unmount();
    act(() => announceCount(9));
    expect(result.current).toEqual([3, 1]);
  });
});

describe('header, cards, hero and page changes', () => {
  test('COV-SSH-23 the header shows the count only when there is something in the cart, and the theme switcher', () => {
    const { rerender } = render(<SiteHeader signedIn onSearch={() => {}} onSignOut={() => {}} />);
    expect(screen.queryByLabelText(/in your cart/)).toBeNull();
    expect(screen.getByRole('group', { name: 'Colour theme' })).toBeTruthy();
    act(() => announceCount(3));
    expect(screen.getByLabelText('3 in your cart').textContent).toBe('3');
    rerender(<SiteHeader signedIn={false} onSearch={() => {}} onSignOut={() => {}} />);
    act(() => announceCount(0));
    expect(screen.queryByLabelText(/in your cart/)).toBeNull();
  });

  test('COV-SSH-24 a product card reveals itself, and a second photo is there to fade in on hover only when the product has one', () => {
    const two = product('p2', { photos: [{ url: 'https://images.example.test/a.png', alt_text: 'First' }, { url: 'https://images.example.test/b.png', alt_text: 'Second' }] });
    const { container } = render(<ProductCards items={[product('p1'), two]} />);
    const cards = container.querySelectorAll('li.card');
    expect(cards).toHaveLength(2);
    expect(cards[0].className).toContain('reveal');
    expect(cards[0].querySelectorAll('img')).toHaveLength(1);
    expect(cards[1].querySelectorAll('img')).toHaveLength(2);
    expect(cards[1].querySelector('img.alt').getAttribute('alt')).toBe('');
  });

  test('COV-SSH-24b a card waits hidden until it scrolls into view and then appears', () => {
    const watchers = [];
    class Watcher {
      constructor(callback) { this.callback = callback; this.observe = vi.fn(); this.disconnect = vi.fn(); watchers.push(this); }
    }
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vi.stubGlobal('IntersectionObserver', Watcher);
    const { container } = render(<ProductCards items={[product('p1')]} />);
    const card = container.querySelector('li.card');
    expect(card.className).not.toContain('is-visible');
    act(() => watchers[0].callback([{ isIntersecting: true }]));
    expect(card.className).toContain('is-visible');
    vi.unstubAllGlobals();
  });

  test('COV-SSH-25 the home page says its headline word by word and a category page has no banner', async () => {
    const services = makeServices({ api: { listCategories: vi.fn(async () => ({ items: [{ category_id: 'c1', name: 'Lamps' }] })), listProducts: vi.fn(async () => ({ items: [], total_count: 0 })) } });
    const home = render(<CategoryScreen services={services} params={{}} />);
    expect(home.container.querySelector('.hero h2').textContent.trim()).toBe('Find things worth keeping.');
    expect(home.container.querySelectorAll('.hero .word')).toHaveLength(4);
    // a space inside an inline-block word is dropped by the browser, so the spaces must sit between the words
    expect([...home.container.querySelectorAll('.hero .word')].every((w) => w.textContent === w.textContent.trim())).toBe(true);
    home.unmount();
    const category = render(<CategoryScreen services={services} params={{ id: 'c1' }} />);
    expect(category.container.querySelector('.hero')).toBeNull();
  });

  test('COV-SSH-26 each screen sits in a page that fades in, and signing out empties the count', async () => {
    sessionStorage.setItem('cart-count', '4');
    const services = makeServices();
    const { container } = render(<App services={services} />);
    expect(container.querySelector('#main > .page')).toBeTruthy();
    expect(await screen.findByLabelText('4 in your cart')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(sessionStorage.getItem('cart-count')).toBe('0');
    expect(screen.queryByLabelText(/in your cart/)).toBeNull();
  });
});

describe('cart feedback', () => {
  test('COV-SSH-27 adding to the cart adds the quantity to the count and shows a toast that goes away', async () => {
    sessionStorage.setItem('cart-count', '1');
    const api = { getProduct: vi.fn(async () => product('p1')), getReputation: vi.fn(async () => ({ seller_id: 's1', rating_count: 0 })), createCart: vi.fn(async () => cartWith([])), createCartItem: vi.fn(async () => cartWith([line('p1', 2)])) };
    render(<ProductScreen services={makeServices({ api })} params={{ id: 'p1' }} go={vi.fn()} />);
    fireEvent.change(await screen.findByLabelText('Quantity'), { target: { value: '2' } });
    vi.useFakeTimers({ shouldAdvanceTime: true });
    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(await screen.findByText(/Added to your cart/)).toBeTruthy();
    expect(sessionStorage.getItem('cart-count')).toBe('3');
    await act(async () => {});
    act(() => vi.advanceTimersByTime(6100));
    expect(screen.queryByText(/Added to your cart/)).toBeNull();
    vi.useRealTimers();
  });

  test('COV-SSH-28 the cart screen tells the header how many items it holds, and nothing while it loads', async () => {
    const api = { createCart: vi.fn(async () => cartWith([line('p1', 2), line('p2', 3)])), getCart: vi.fn(async () => cartWith([line('p1', 1)])), updateCartItem: vi.fn(async () => ({})) };
    render(<CartScreen services={makeServices({ api })} />);
    expect(sessionStorage.getItem('cart-count')).toBeNull();
    expect(await screen.findByText('Lamp p1')).toBeTruthy();
    await vi.waitFor(() => expect(sessionStorage.getItem('cart-count')).toBe('5'));
    fireEvent.change(screen.getAllByLabelText('Quantity')[0], { target: { value: '1' } });
    await vi.waitFor(() => expect(sessionStorage.getItem('cart-count')).toBe('1'));
  });
});
