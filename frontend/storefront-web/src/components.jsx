import { useState } from 'react';
import { useCartCount } from './cart-count.js';
import { useReveal } from './shared/motion.js';
import { Alert, Button, PriceDisplay, Rating, ResourceView, ThemePicker } from './shared/ui.jsx';
import { useResource } from './shared/use-resource.js';

// Storefront header (docs/design/components/site-header.md): skip link, wordmark, search, account, orders and cart links.
export function SiteHeader({ signedIn, onSearch, onSignOut }) {
  const [text, setText] = useState('');
  const [count, bumps] = useCartCount();
  return (
    <header className="topbar" data-component="site-header">
      <a className="skip" href="#main">Skip to main content</a>
      <a className="wordmark" href="#/" aria-label="Marketplace home">Marketplace</a>
      <form role="search" className="row" onSubmit={(event) => { event.preventDefault(); onSearch(text); }}>
        <label className="skip" htmlFor="site-search">Search products</label>
        <input id="site-search" type="search" placeholder="Search products" value={text} onChange={(event) => setText(event.target.value)} />
        <Button variant="primary" type="submit">Search</Button>
      </form>
      <nav aria-label="Account">
        {signedIn ? <a href="#/orders">Orders</a> : null}
        <a href="#/cart" className="cart-link">
          Cart
          {count > 0 ? <span key={bumps} className="cart-badge" aria-label={`${count} in your cart`}>{count}</span> : null}
        </a>
        {signedIn ? <button type="button" className="btn btn-text" onClick={onSignOut}>Sign out</button> : <a href="#/sign-in">Sign in</a>}
        <ThemePicker />
      </nav>
    </header>
  );
}

// Storefront footer: the brand and a few honest words about what the marketplace is.
export function SiteFooter() {
  return (
    <footer className="site-footer" data-component="site-footer">
      <div className="row">
        <strong>Marketplace</strong>
        <span>Independent sellers, one simple checkout.</span>
      </div>
    </footer>
  );
}

export function NotAllowed() {
  return (
    <main className="screen" data-component="not-allowed">
      <h1>You cannot open this page</h1>
      <Alert kind="error">Your account does not have access to this page.</Alert>
      <a href="#/">Back to the marketplace</a>
    </main>
  );
}

// Product cards with image, title, price and seller name (the category and search lists).
// A card appears (fades and rises) when it scrolls into view; a second photo, when there is one, fades in on hover.
function ProductCard({ p, index }) {
  const [ref, visible] = useReveal();
  return (
    <li ref={ref} className={`card reveal${visible ? ' is-visible' : ''}`} style={{ '--i': index % 6 }} data-component="product-card">
      <div className="card-media">
        <img src={p.photos[0].url} alt={p.photos[0].alt_text} width="320" height="320" loading="lazy" />
        {p.photos[1] === undefined ? null : <img className="alt" src={p.photos[1].url} alt="" width="320" height="320" loading="lazy" />}
      </div>
      <div className="card-body">
        <h3><a href={`#/product/${encodeURIComponent(p.product_id)}`}>{p.title}</a></h3>
        <PriceDisplay minor={p.price_minor} currency={p.currency} />
        <span className="muted">{p.seller.display_name}</span>
        <Rating average={p.average_rating} count={p.rating_count} />
      </div>
    </li>
  );
}

export function ProductCards({ items }) {
  return (
    <ul className="grid" aria-label="Products">
      {items.map((p, index) => <ProductCard key={p.product_id} p={p} index={index} />)}
    </ul>
  );
}

// A page of products, 24 at a time, with the total; the server does the search, filter and sort.
export function ProductGrid({ load, deps, empty }) {
  const [tokens, setTokens] = useState([undefined]);
  const token = tokens[tokens.length - 1];
  const resource = useResource(() => load(token), [...deps, token]);
  return (
    <ResourceView resource={resource} isEmpty={(page) => page.items.length === 0} empty={empty} loadingLabel="Loading products" skeleton>
      {(page) => (
        <div>
          <p className="muted" aria-live="polite">{`${page.total_count} products`}</p>
          <ProductCards items={page.items} />
          <nav className="row" aria-label="Pages" data-component="pagination">
            <Button variant="secondary" disabled={tokens.length === 1} onClick={() => setTokens(tokens.slice(0, -1))}>Previous page</Button>
            <Button variant="secondary" disabled={page.next_page_token === undefined} onClick={() => setTokens([...tokens, page.next_page_token])}>Next page</Button>
          </nav>
        </div>
      )}
    </ResourceView>
  );
}
