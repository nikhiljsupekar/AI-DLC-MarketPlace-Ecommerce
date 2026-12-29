import { Fragment, useState } from 'react';
import { ProductGrid } from '../components.jsx';
import { Button, ResourceView, Screen, Select, TextInput } from '../shared/ui.jsx';
import { useResource } from '../shared/use-resource.js';

// Category names come from data (D1: the niche is undecided), never from the code.
function CategoryNav({ api, active }) {
  const categories = useResource(() => api.listCategories({ page_size: 100 }), []);
  return (
    <ResourceView resource={categories} isEmpty={(page) => page.items.length === 0} empty={{ title: 'No categories yet', text: 'The marketplace has no categories yet.' }} loadingLabel="Loading categories">
      {(page) => (
        <nav aria-label="Categories" data-component="category-nav" className="row">
          {page.items.map((c) => (
            <a key={c.category_id} href={`#/category/${encodeURIComponent(c.category_id)}`} aria-current={c.category_id === active ? 'page' : undefined}>{c.name}</a>
          ))}
        </nav>
      )}
    </ResourceView>
  );
}

const HEADLINE = 'Find things worth keeping.';

// The welcome banner of the home page (shown above the categories when no category is chosen).
function Hero() {
  return (
    <section className="hero" aria-label="Welcome" data-component="hero">
      <h2>
        {HEADLINE.split(' ').map((word, index) => (
          <Fragment key={word}>
            {index === 0 ? null : ' '}
            <span className="word" style={{ animationDelay: `${index * 110}ms` }}>{word}</span>
          </Fragment>
        ))}
      </h2>
      <p className="hero-lead">Goods from independent sellers, all in one place, with one simple checkout.</p>
      <div className="row">
        <a className="btn btn-primary" href="#/search?q=">Shop everything</a>
        <a className="btn btn-secondary" href="#/search?q=&sort=newest">See what is new</a>
      </div>
    </section>
  );
}

// Screen SCR-01 "Browse by category" (US-P2-01): the published products of a category, newest first, 24 to a page with the total.
export function CategoryScreen({ services, params }) {
  const { api } = services;
  return (
    <Screen title="Browse by category" hero={params.id === undefined ? <Hero /> : undefined} data-screen="SCR-01">
      <CategoryNav api={api} active={params.id} />
      <ProductGrid
        load={(token) => api.listProducts({ category_id: params.id, sort: 'newest', page_size: 24, page_token: token })}
        deps={[params.id]}
        empty={{ title: 'Nothing here yet', text: 'There are no products in this category yet. Try another category.', action: <a href="#/">Browse all products</a> }}
      />
    </Screen>
  );
}

const SORTS = [
  { value: 'relevance', label: 'Best match' },
  { value: 'price_asc', label: 'Price, lowest first' },
  { value: 'price_desc', label: 'Price, highest first' },
  { value: 'rating_desc', label: 'Best rated' },
  { value: 'newest', label: 'Newest' },
];

const minor = (text) => (text === '' ? undefined : Math.round(Number(text) * 100));

// Screen SCR-02 "Search, filter and sort" (US-P2-02, US-P2-03): the keyword, the filters and the sort are sent to the server.
export function SearchScreen({ services, query }) {
  const { api } = services;
  const [form, setForm] = useState({ q: query.q || '', min: '', max: '', rating: '', sort: 'relevance' });
  const [applied, setApplied] = useState(form);
  const set = (name) => (value) => setForm({ ...form, [name]: value });
  return (
    <Screen title="Search, filter and sort" data-screen="SCR-02">
      <form className="stack" onSubmit={(event) => { event.preventDefault(); setApplied(form); }}>
        <TextInput label="Search" id="q" value={form.q} onChange={set('q')} hint="" error="" type="search" />
        <div className="row">
          <TextInput label="Lowest price" id="min" value={form.min} onChange={set('min')} hint="" error="" type="number" />
          <TextInput label="Highest price" id="max" value={form.max} onChange={set('max')} hint="" error="" type="number" />
          <Select label="Lowest rating" id="rating" value={form.rating} onChange={set('rating')} options={[{ value: '', label: 'Any' }, { value: '3', label: '3 and up' }, { value: '4', label: '4 and up' }]} />
          <Select label="Sort by" id="sort" value={form.sort} onChange={set('sort')} options={SORTS} />
        </div>
        <Button variant="primary" type="submit">Apply</Button>
      </form>
      <ProductGrid
        load={(token) => api.listProducts({ q: applied.q, min_price_minor: minor(applied.min), max_price_minor: minor(applied.max), min_rating: applied.rating, sort: applied.sort, page_size: 24, page_token: token })}
        deps={[applied]}
        empty={{ title: 'No products match', text: 'Try fewer words, widen the price range or browse a category.', action: <a href="#/">Browse categories</a> }}
      />
    </Screen>
  );
}
