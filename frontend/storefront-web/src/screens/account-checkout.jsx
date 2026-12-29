import { useState } from 'react';
import { UserError } from '../shared/api-core.js';
import { Alert, Button, ResourceView, Screen, TextInput, useAction } from '../shared/ui.jsx';
import { useResource } from '../shared/use-resource.js';
import { CartLines, hasGoneLines } from './product-cart.jsx';

// Screen SCR-05 "Create an account and sign in" (US-P2-07): an account needs a confirmed email address before the first sign-in.
export function SignInScreen({ services, query, go }) {
  const { api, identity, session } = services;
  const [form, setForm] = useState({ email: '', password: '', name: '', code: '' });
  const [mode, setMode] = useState('sign-in');
  const [account, setAccount] = useState(null);
  const set = (name) => (value) => setForm({ ...form, [name]: value });
  const back = query.return || '/';
  const finish = (token) => {
    session.set(token);
    if (back.startsWith('http')) services.navigate(`${back}#token=${encodeURIComponent(token)}`);
    else go(back);
  };
  const signIn = useAction(async () => finish(await identity.signIn(form.email, form.password)));
  const register = useAction(async () => setAccount(await api.createAccount({ email: form.email, password: form.password, display_name: form.name })));
  const confirm = useAction(async () => {
    await api.confirmEmailVerification(account.account_id, form.code);
    const token = await identity.signIn(form.email, form.password);
    session.set(token);
    const mine = await api.getAccount(account.account_id);
    if (!mine.email_verified) throw new UserError('The email address is not confirmed yet.');
    finish(token);
  });
  const active = account === null ? (mode === 'sign-in' ? signIn : register) : confirm;
  return (
    <Screen title="Create an account and sign in" data-screen="SCR-05">
      <form className="stack" onSubmit={(event) => { event.preventDefault(); active.submit(); }}>
        <TextInput label="Email address" id="email" value={form.email} onChange={set('email')} hint="" error="" type="email" />
        <TextInput label="Password" id="password" value={form.password} onChange={set('password')} hint={mode === 'register' ? 'At least 12 characters' : ''} error="" type="password" />
        {mode === 'register' && account === null ? <TextInput label="Name" id="name" value={form.name} onChange={set('name')} hint="" error="" type="text" /> : null}
        {account === null ? null : <TextInput label="Confirmation code" id="code" value={form.code} onChange={set('code')} hint="We sent a 6 digit code to your email address" error="" type="text" />}
        {active.error === '' ? null : <Alert kind="error">{active.error}</Alert>}
        <div className="row">
          <Button variant="primary" type="submit" busy={active.busy}>{account !== null ? 'Confirm and sign in' : mode === 'sign-in' ? 'Sign in' : 'Create account'}</Button>
          {account === null ? <Button variant="text" type="button" onClick={() => setMode(mode === 'sign-in' ? 'register' : 'sign-in')}>{mode === 'sign-in' ? 'Create an account' : 'I have an account'}</Button> : null}
        </div>
      </form>
    </Screen>
  );
}

const EMPTY_ADDRESS = { recipient_name: '', line1: '', line2: '', city: '', postal_code: '', country: '' };

function PendingPayment({ services }) {
  const { api, storage } = services;
  const paymentId = storage.getItem('marketplace.pendingPayment');
  const result = useResource(async () => {
    const payment = await api.getPayment(paymentId);
    return payment.order_id === undefined ? { payment } : { payment, order: await api.getOrder(payment.order_id) };
  }, [paymentId]);
  return (
    <ResourceView resource={result} isEmpty={() => false} empty={{ title: '', text: '' }} loadingLabel="Checking your payment">
      {({ payment, order }) => {
        if (payment.status === 'failed') return <Alert kind="error">The payment did not go through. Your cart is kept; you can try again.</Alert>;
        if (order === undefined) return (
          <div>
            <Alert kind="info">We are waiting for the payment provider to confirm your payment. Check again in a moment.</Alert>
            <Button variant="secondary" onClick={result.reload}>Check again</Button>
          </div>
        );
        return (
          <section aria-label="Order confirmation">
            <Alert kind="success">Thank you. Your order number is {order.order_number}.</Alert>
            <a href="#/orders">See your orders</a>
          </section>
        );
      }}
    </ResourceView>
  );
}

// The return from the payment provider's hosted page (the same screen SCR-06, confirmation state).
export function CheckoutReturnScreen({ services }) {
  return (
    <Screen title="Check out and pay" data-screen="SCR-06">
      <PendingPayment services={services} />
    </Screen>
  );
}

// Screen SCR-06 "Check out and pay" (US-P2-08): the order summary, the delivery address, then the provider's hosted payment page;
// on return the order status is read from the Ordering Service and the return address alone is never trusted.
export function CheckoutScreen({ services }) {
  const { api, storage } = services;
  const cart = useResource(() => api.createCart(), []);
  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const set = (name) => (value) => setAddress({ ...address, [name]: value });
  const pay = useAction(async () => {
    const body = { recipient_name: address.recipient_name, line1: address.line1, city: address.city, postal_code: address.postal_code, country: address.country };
    if (address.line2 !== '') body.line2 = address.line2;
    const started = await api.createOrder({ cart_id: cart.data.cart_id, delivery_address: body, expected_total_minor: cart.data.total_minor, return_url: `${services.origin}/#/checkout/return` });
    storage.setItem('marketplace.pendingPayment', started.payment_id);
    services.navigate(started.hosted_payment_url);
    return started;
  });
  return (
    <Screen title="Check out and pay" data-screen="SCR-06">
      <ResourceView resource={cart} isEmpty={(c) => c.groups.length === 0} empty={{ title: 'Your cart is empty', text: 'Add products before you check out.', action: <a href="#/cart">Go to the cart</a> }} loadingLabel="Loading your order">
        {(c) => (
          <form className="checkout" onSubmit={(event) => { event.preventDefault(); pay.submit(); }}>
            <div className="checkout-fields">
              <h2>Delivery address</h2>
              <TextInput label="Recipient name" id="recipient" value={address.recipient_name} onChange={set('recipient_name')} hint="" error="" type="text" />
              <TextInput label="Address line 1" id="line1" value={address.line1} onChange={set('line1')} hint="" error="" type="text" />
              <TextInput label="Address line 2" id="line2" value={address.line2} onChange={set('line2')} hint="Optional" error="" type="text" />
              <div className="field-row">
                <TextInput label="City" id="city" value={address.city} onChange={set('city')} hint="" error="" type="text" />
                <TextInput label="Postal code" id="postal" value={address.postal_code} onChange={set('postal_code')} hint="" error="" type="text" />
                <TextInput label="Country code" id="country" value={address.country} onChange={set('country')} hint="Two letters, for example NL" error="" type="text" />
              </div>
              <p className="muted">You pay on the hosted page of our payment provider. We never see or store your card number.</p>
            </div>
            <CartLines
              cart={c}
              busy
              stacked
              onChange={() => {}}
              onRemove={() => {}}
              aside={(
                <>
                  {pay.error === '' ? null : <Alert kind="error">{pay.error}</Alert>}
                  {hasGoneLines(c) ? <p className="muted">An item in your cart is no longer available. <a href="#/cart">Go to the cart</a> to remove it.</p> : null}
                  <Button variant="primary" type="submit" busy={pay.busy} disabled={hasGoneLines(c)}>Pay now</Button>
                </>
              )}
            />
          </form>
        )}
      </ResourceView>
    </Screen>
  );
}
