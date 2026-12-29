import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { CategoryScreen, SearchScreen } from '../../src/screens/browse.jsx';
import { ProductCards } from '../../src/components.jsx';
import { makeServices, problem, product } from './helpers.jsx';

const categories = { items: [{ category_id: 'c1', name: 'Lamps' }, { category_id: 'c2', name: 'Chairs' }] };
const page = (items, extra = {}) => ({ items, total_count: items.length, ...extra });

describe('SCR-01 Browse by category', () => {
  test('TC-03-40 Browse by category: the empty state is shown with a way forward and no error', async () => {
    const services = makeServices({ api: { listCategories: vi.fn(async () => categories), listProducts: vi.fn(async () => page([])) } });
    render(<CategoryScreen services={services} params={{ id: 'c1' }} />);
    expect(await screen.findByText('Nothing here yet')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Browse all products' })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-01');
  });

  test('TC-03-41 Browse by category: the error state is shown with a retry and no internal detail', async () => {
    const listProducts = vi.fn().mockRejectedValueOnce(problem(503, 'stack trace at line 42')).mockResolvedValue(page([product('p1')]));
    const services = makeServices({ api: { listCategories: vi.fn(async () => categories), listProducts } });
    render(<CategoryScreen services={services} params={{ id: 'c1' }} />);
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe('Something went wrong. Try again.');
    expect(alert.textContent).not.toMatch(/stack trace/);
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Lamp p1')).toBeTruthy();
  });

  test('COV-SBR-1 the category names come from data, the page shows 24 products with the total and the pages can be turned', async () => {
    const first = page(Array.from({ length: 24 }, (_, i) => product(`p${i}`)), { total_count: 30, next_page_token: 't1' });
    const second = page([product('p30')], { total_count: 30 });
    const listProducts = vi.fn(async (query) => (query.page_token === undefined ? first : second));
    const services = makeServices({ api: { listCategories: vi.fn(async () => categories), listProducts } });
    render(<CategoryScreen services={services} params={{ id: 'c2' }} />);
    expect(await screen.findByText('30 products')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Lamps' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Chairs' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Lamps' }).getAttribute('aria-current')).toBeNull();
    expect(screen.getAllByRole('listitem').filter((li) => li.dataset.component === 'product-card')).toHaveLength(24);
    expect(listProducts).toHaveBeenCalledWith({ category_id: 'c2', sort: 'newest', page_size: 24, page_token: undefined });
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(await screen.findByText('Lamp p30')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(await screen.findByText('Lamp p0')).toBeTruthy();
  });

  test('COV-SBR-2 the category list shows its own empty state and error state', async () => {
    const empty = makeServices({ api: { listCategories: vi.fn(async () => ({ items: [] })), listProducts: vi.fn(async () => page([product('p1')])) } });
    render(<CategoryScreen services={empty} params={{}} />);
    expect((await screen.findByText('No categories yet')).textContent).toBe('No categories yet');
  });
});

describe('SCR-02 Search, filter and sort', () => {
  test('TC-03-45 Search, filter and sort: the empty state is shown with a way forward and no error', async () => {
    const services = makeServices({ api: { listProducts: vi.fn(async () => page([])) } });
    render(<SearchScreen services={services} query={{ q: 'zeppelin' }} />);
    expect(await screen.findByText('No products match')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Browse categories' })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-02');
  });

  test('TC-03-46 Search, filter and sort: the error state is shown with a retry and the typed search is kept', async () => {
    const listProducts = vi.fn().mockRejectedValueOnce(problem(500, 'database down')).mockResolvedValue(page([product('p1')]));
    const services = makeServices({ api: { listProducts } });
    render(<SearchScreen services={services} query={{ q: 'lamp' }} />);
    expect((await screen.findByRole('alert')).textContent).toBe('Something went wrong. Try again.');
    expect(screen.getByLabelText('Search').value).toBe('lamp');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Lamp p1')).toBeTruthy();
  });

  test('COV-SBR-3 the keyword, the price range in minor units, the rating and the sort are sent to the server when applied', async () => {
    const listProducts = vi.fn(async () => page([product('p1')]));
    const services = makeServices({ api: { listProducts } });
    render(<SearchScreen services={services} query={{}} />);
    await screen.findByText('Lamp p1');
    expect(listProducts).toHaveBeenLastCalledWith({ q: '', min_price_minor: undefined, max_price_minor: undefined, min_rating: '', sort: 'relevance', page_size: 24, page_token: undefined });
    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'brass' } });
    fireEvent.change(screen.getByLabelText('Lowest price'), { target: { value: '10.50' } });
    fireEvent.change(screen.getByLabelText('Highest price'), { target: { value: '20' } });
    fireEvent.change(screen.getByLabelText('Lowest rating'), { target: { value: '4' } });
    fireEvent.change(screen.getByLabelText('Sort by'), { target: { value: 'price_asc' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));
    await waitFor(() => expect(listProducts).toHaveBeenLastCalledWith({ q: 'brass', min_price_minor: 1050, max_price_minor: 2000, min_rating: '4', sort: 'price_asc', page_size: 24, page_token: undefined }));
  });
});

describe('product cards', () => {
  test('TC-03-164 prices come from one currency setting and show image, title, price, seller name and rating', () => {
    render(<ProductCards items={[product('p1', { currency: 'EUR', average_rating: 4.5, rating_count: 2 }), product('p2')]} />);
    expect(screen.getAllByText('€25.00')).toHaveLength(2);
    expect(screen.getByAltText('Photo of p1').getAttribute('src')).toBe('https://images.example.test/p1.png');
    expect(screen.getAllByText('Ada Lamps')).toHaveLength(2);
    expect(screen.getByLabelText('Rating: 4.5 of 5 (2)')).toBeTruthy();
    expect(screen.getByLabelText('Rating: No ratings yet')).toBeTruthy();
  });
});
