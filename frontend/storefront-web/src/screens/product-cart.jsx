import { useEffect, useState } from 'react';
import { announceAdded, announceCount } from '../cart-count.js';
import { Alert, Button, PriceDisplay, Rating, ResourceView, Screen, TextInput, Toast, blurOnWheel, useAction } from '../shared/ui.jsx';
import { useResource } from '../shared/use-resource.js';

// The seller name with the seller's rating and count (the rating is read from the Reputation Service; nothing is shown while it loads or when it fails).
function SellerLine({ api, seller }) {
  const reputation = useResource(() => api.getReputation(seller.seller_id), [seller.seller_id]);
  const ready = reputation.status === 'ready';
  return (
    <p>
      Sold by <strong>{seller.display_name}</strong> {ready ? <Rating average={reputation.data.average_rating} count={reputation.data.rating_count} /> : null}
    </p>
  );
}

// Screen SCR-03 "Product page" (US-P2-04, US-P2-05): all photos, description, price, availability, the seller name and rating, and the add to cart.
export function ProductScreen({ services, params, go }) {
  const { api, session } = services;
  const product = useResource(() => api.getProduct(params.id), [params.id]);
  const [quantity, setQuantity] = useState('1');
  const add = useAction(async () => {
    const cart = await api.createCart();
    return api.createCartItem(cart.cart_id, { listing_id: params.id, quantity: Number(quantity) });
  });
  const [toastOpen, setToastOpen] = useState(false);
  const onAdd = async () => {
    if (session.token === null) return go(`/sign-in?return=${encodeURIComponent(`/product/${params.id}`)}`);
    const added = await add.submit();
    if (added === null) return null;
    announceAdded(Number(quantity));
    return setToastOpen(true);
  };
  return (
    <Screen title="Product page" data-screen="SCR-03">
      <ResourceView resource={product} isEmpty={() => false} empty={{ title: '', text: '' }} loadingLabel="Loading the product">
        {(p) => (
          <article className="product-layout" data-component="product-gallery">
            <div className="product-media">
              {p.photos.map((photo) => <img key={photo.url} src={photo.url} alt={photo.alt_text} width="640" height="640" />)}
            </div>
            <div className="product-info">
            <h2>{p.title}</h2>
            <p>{p.description}</p>
            <PriceDisplay minor={p.price_minor} currency={p.currency} />
            <p className="muted">{p.available_quantity > 0 ? `${p.available_quantity} available` : 'Sold out'}</p>
            <SellerLine api={api} seller={p.seller} />
            <div className="row">
              <TextInput label="Quantity" id="quantity" value={quantity} onChange={setQuantity} hint="" error="" type="number" />
              <Button variant="primary" busy={add.busy} disabled={p.available_quantity === 0} onClick={onAdd}>Add to cart</Button>
            </div>
            {add.error === '' ? null : <Alert kind="error">{add.error}</Alert>}
            {toastOpen ? <Toast kind="success" onClose={() => setToastOpen(false)}>Added to your cart. <a href="#/cart">View the cart</a></Toast> : null}
            </div>
          </article>
        )}
      </ResourceView>
    </Screen>
  );
}

// A line whose listing was removed or unpublished comes back from the API with available false: it cannot be bought, only removed.
export const hasGoneLines = (cart) => cart.groups.some((g) => g.lines.some((l) => l.available === false));

// The lines of a cart grouped by seller, and the order summary (the total and, under it, `aside`: the check out link or the pay button).
// stacked: the summary sits under the lines instead of beside them (the check out page has its address form beside).
export function CartLines({ cart, onChange, onRemove, busy, aside, stacked }) {
  return (
    <div className={stacked ? 'cart-stacked' : 'cart-layout'}>
      <div className="stack">
        {cart.groups.map((group) => (
          <section key={group.seller_id} aria-label={`Items from ${group.seller_name}`} className="card">
            <h2>{group.seller_name}</h2>
            {group.lines.map((line) => (
              <div key={line.item_id} className={`row between${line.available === false ? ' is-gone' : ''}`} data-component="cart-line-item">
                <span className="line-title">
                  {line.title}
                  {line.available === false ? <span className="badge badge-removed gone">No longer available</span> : null}
                </span>
                <PriceDisplay minor={line.unit_price_minor} currency={cart.currency} />
                <label className="row" htmlFor={`q-${line.item_id}`}>
                  Quantity
                  <input id={`q-${line.item_id}`} type="number" min="1" max="99" value={line.quantity} disabled={busy || line.available === false} onWheel={blurOnWheel} onChange={(event) => onChange(line.item_id, Number(event.target.value))} />
                </label>
                <PriceDisplay minor={line.line_total_minor} currency={cart.currency} animate />
                <Button variant="text" disabled={busy} onClick={() => onRemove(line.item_id)}>Remove</Button>
              </div>
            ))}
            <p className="subtotal">Subtotal <PriceDisplay minor={group.subtotal_minor} currency={cart.currency} animate /></p>
          </section>
        ))}
      </div>
      <aside className="summary" data-component="order-summary" aria-label="Order summary">
        <h2>Order summary</h2>
        <p className="total">Total <PriceDisplay minor={cart.total_minor} currency={cart.currency} animate /></p>
        {aside}
      </aside>
    </div>
  );
}

// Screen SCR-04 "Cart" (US-P2-06): lines grouped by seller with quantity, price and total; a quantity above the stock names the maximum.
export function CartScreen({ services }) {
  const { api } = services;
  const cart = useResource(() => api.createCart(), []);
  const [latest, setLatest] = useState(null);
  const change = useAction(async (call) => {
    await call();
    const fresh = await api.getCart(cart.data.cart_id);
    setLatest(fresh);
    return fresh;
  });
  const current = latest === null ? cart.data : latest;
  useEffect(() => {
    if (current) announceCount(current.groups.flatMap((g) => g.lines).reduce((sum, line) => sum + line.quantity, 0));
  }, [current]);
  return (
    <Screen title="Cart" data-screen="SCR-04">
      <ResourceView
        resource={cart.status === 'ready' ? { ...cart, data: current } : cart}
        isEmpty={(c) => c.groups.length === 0}
        empty={{ title: 'Your cart is empty', text: 'Add products to your cart to check out.', action: <a href="#/">Browse products</a> }}
        loadingLabel="Loading your cart"
      >
        {(c) => (
          <CartLines
            cart={c}
            busy={change.busy}
            onChange={(itemId, quantity) => change.submit(() => api.updateCartItem(c.cart_id, itemId, quantity))}
            onRemove={(itemId) => change.submit(() => api.deleteCartItem(c.cart_id, itemId))}
            aside={(
              <>
                {change.error === '' ? null : <Alert kind="error">{change.error}</Alert>}
                {hasGoneLines(c) ? (
                  <>
                    <p className="muted">Remove the items that are no longer available to continue.</p>
                    <Button variant="primary" disabled>Check out</Button>
                  </>
                ) : <a className="btn btn-primary" href="#/checkout">Check out</a>}
              </>
            )}
          />
        )}
      </ResourceView>
    </Screen>
  );
}
