import { useEffect, useState } from 'react';
import { NotAllowed, SiteFooter, SiteHeader } from './components.jsx';
import { CheckoutReturnScreen, CheckoutScreen, SignInScreen } from './screens/account-checkout.jsx';
import { CategoryScreen, SearchScreen } from './screens/browse.jsx';
import { OrdersScreen, RateScreen, ReturnScreen } from './screens/orders.jsx';
import { CartScreen, ProductScreen } from './screens/product-cart.jsx';
import { EmptyState } from './shared/ui.jsx';
import { announceCount } from './cart-count.js';
import { go, matchRoute, queryOf, useHashPath } from './shared/router.js';

// Storefront Web algorithm: 1 resolve the address to a screen (SCR-01 to SCR-09); a screen that needs a signed-in customer sends a visitor to sign in and brings them back.
// access: public screens need no session; customer screens need a valid session with the customer role.
export const ROUTES = [
  { path: '/', Screen: CategoryScreen, access: 'public' },
  { path: '/category/:id', Screen: CategoryScreen, access: 'public' },
  { path: '/search', Screen: SearchScreen, access: 'public' },
  { path: '/product/:id', Screen: ProductScreen, access: 'public' },
  { path: '/sign-in', Screen: SignInScreen, access: 'public' },
  { path: '/cart', Screen: CartScreen, access: 'customer' },
  { path: '/checkout', Screen: CheckoutScreen, access: 'customer' },
  { path: '/checkout/return', Screen: CheckoutReturnScreen, access: 'customer' },
  { path: '/orders', Screen: OrdersScreen, access: 'customer' },
  { path: '/orders/:id', Screen: OrdersScreen, access: 'customer' },
  { path: '/orders/:id/return', Screen: ReturnScreen, access: 'customer' },
  { path: '/orders/:id/rate', Screen: RateScreen, access: 'customer' },
];

function Redirect({ to }) {
  useEffect(() => go(to), [to]);
  return null;
}

export function App({ services }) {
  const path = useHashPath();
  const [, refresh] = useState(0);
  const found = matchRoute(ROUTES, path);
  const roles = services.session.roles();
  const signedIn = services.session.claims() !== null;
  let body;
  if (found === null) body = <main className="screen"><EmptyState title="Page not found" text="This page does not exist." action={<a href="#/">Back to the marketplace</a>} /></main>;
  else if (found.route.access === 'public') body = <found.route.Screen services={services} params={found.params} query={queryOf(path)} go={go} />;
  else if (!signedIn) body = <Redirect to={`/sign-in?return=${encodeURIComponent(path)}`} />;
  else if (!roles.includes('customer')) body = <NotAllowed />;
  else body = <found.route.Screen services={services} params={found.params} query={queryOf(path)} go={go} />;
  return (
    <div>
      <SiteHeader
        signedIn={signedIn}
        onSearch={(text) => go(`/search?q=${encodeURIComponent(text)}`)}
        onSignOut={() => { services.session.clear(); announceCount(0); refresh((n) => n + 1); go('/'); }}
      />
      <div id="main">
        <div key={found === null ? 'none' : found.route.path} className="page">{body}</div>
      </div>
      <SiteFooter />
    </div>
  );
}
