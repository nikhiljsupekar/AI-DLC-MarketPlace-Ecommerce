import { Alert, ThemePicker } from './shared/ui.jsx';

// Navigation of the console by role (docs/design/components/console-shell.md): items the role cannot use are not shown.
export const NAV = {
  seller: [
    { href: '#/listings', label: 'Listings' },
    { href: '#/listings/new', label: 'New listing' },
    { href: '#/orders', label: 'Orders' },
    { href: '#/returns', label: 'Returns' },
    { href: '#/payouts', label: 'Payouts' },
  ],
  operator: [
    { href: '#/applications', label: 'Seller applications' },
    { href: '#/removals', label: 'Listings' },
    { href: '#/categories', label: 'Categories and commission' },
    { href: '#/disputes', label: 'Disputes' },
    { href: '#/dashboard', label: 'Dashboard' },
  ],
  customer: [{ href: '#/register', label: 'Register as a seller' }],
};

// Frame of the seller and operator consoles: top bar with the role, side navigation of that role and the content slot.
export function ConsoleShell({ variant, path, onSignOut, children }) {
  return (
    <div className="shell" data-component="console-shell" data-variant={variant}>
      <header className="topbar">
        <a className="skip" href="#main">Skip to main content</a>
        <span className="wordmark">Marketplace console</span>
        <span className="muted">{variant}</span>
        <ThemePicker />
        <button type="button" className="btn btn-text" onClick={onSignOut}>Sign out</button>
      </header>
      <nav className="side" aria-label="Console">
        {NAV[variant].map((item) => (
          <a key={item.href} href={item.href} aria-current={path === item.href.slice(1) ? 'page' : undefined}>{item.label}</a>
        ))}
      </nav>
      <div id="main">
        <div key={path} className="page">{children}</div>
      </div>
    </div>
  );
}

export function NotAllowed() {
  return (
    <main className="screen" data-component="not-allowed">
      <h1>You cannot open this page</h1>
      <Alert kind="error">Your role does not have access to this page.</Alert>
    </main>
  );
}

export function SignInPrompt({ address }) {
  return (
    <main className="screen">
      <h1>Sign in to the console</h1>
      <p>Sign in with your seller or operator account to continue.</p>
      <a className="btn btn-primary" href={address}>Sign in</a>
    </main>
  );
}
