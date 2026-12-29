import { useEffect, useState } from 'react';
import { ConsoleShell, NotAllowed, SignInPrompt } from './components.jsx';
import { ApplicationsScreen, CategoriesCommissionScreen, DashboardScreen, DisputesScreen, RemoveListingScreen } from './screens/operator.jsx';
import { ListingsScreen, PayoutsScreen, SellerOrdersScreen, SellerReturnsScreen } from './screens/seller-ops.jsx';
import { FeesScreen, ListingDetailsScreen, PhotosScreen, SellerRegisterScreen } from './screens/seller-setup.jsx';
import { EmptyState } from './shared/ui.jsx';
import { go, matchRoute, queryOf, useHashPath } from './shared/router.js';

// Console Web algorithm: 1 read the role from the session; show only the navigation of that role and refuse any other address with a not-allowed screen.
// Seller screens: SCR-10 to SCR-15, SCR-21, SCR-22. Operator screens: SCR-16 to SCR-20. A person with the customer role may only register as a seller.
export const ROUTES = [
  { path: '/register', Screen: SellerRegisterScreen, roles: ['customer', 'seller'] },
  { path: '/listings', Screen: ListingsScreen, roles: ['seller'] },
  { path: '/listings/new', Screen: ListingDetailsScreen, roles: ['seller'] },
  { path: '/listings/:id/details', Screen: ListingDetailsScreen, roles: ['seller'] },
  { path: '/listings/:id/photos', Screen: PhotosScreen, roles: ['seller'] },
  { path: '/listings/:id/fees', Screen: FeesScreen, roles: ['seller'] },
  { path: '/orders', Screen: SellerOrdersScreen, roles: ['seller'] },
  { path: '/returns', Screen: SellerReturnsScreen, roles: ['seller'] },
  { path: '/payouts', Screen: PayoutsScreen, roles: ['seller'] },
  { path: '/applications', Screen: ApplicationsScreen, roles: ['operator'] },
  { path: '/removals', Screen: RemoveListingScreen, roles: ['operator'] },
  { path: '/categories', Screen: CategoriesCommissionScreen, roles: ['operator'] },
  { path: '/disputes', Screen: DisputesScreen, roles: ['operator'] },
  { path: '/dashboard', Screen: DashboardScreen, roles: ['operator'] },
];

// The role that decides the navigation: the operator first, then the seller, then a customer who may register.
export const variantOf = (roles) => (roles.includes('operator') ? 'operator' : roles.includes('seller') ? 'seller' : 'customer');
const HOME = { operator: '/applications', seller: '/listings', customer: '/register' };

function Redirect({ to }) {
  useEffect(() => go(to), [to]);
  return null;
}

export function App({ services }) {
  const path = useHashPath();
  const [, refresh] = useState(0);
  if (services.session.claims() === null) return <SignInPrompt address={services.signInAddress()} />;
  const roles = services.session.roles();
  const variant = variantOf(roles);
  const found = matchRoute(ROUTES, path);
  let body;
  if (path === '/') body = <Redirect to={HOME[variant]} />;
  else if (found === null) body = <main className="screen"><EmptyState title="Page not found" text="This page does not exist." /></main>;
  else if (!found.route.roles.some((r) => roles.includes(r))) body = <NotAllowed />;
  else body = <found.route.Screen services={services} params={found.params} query={queryOf(path)} go={go} />;
  return (
    <ConsoleShell variant={variant} path={path} onSignOut={() => { services.session.clear(); refresh((n) => n + 1); }}>
      {body}
    </ConsoleShell>
  );
}
