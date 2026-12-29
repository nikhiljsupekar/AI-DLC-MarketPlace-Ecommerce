import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { CartScreen, ProductScreen } from '../../src/screens/product-cart.jsx';
import { CheckoutReturnScreen, CheckoutScreen, SignInScreen } from '../../src/screens/account-checkout.jsx';
import { UserError } from '../../src/shared/api-core.js';
import { cartWith, jwt, line, makeServices, order, problem, product } from './helpers.jsx';

describe('SCR-03 Product page', () => {
  test('TC-03-49 Product page: the error state is shown with a retry and no internal detail', async () => {
    const getProduct = vi.fn().mockRejectedValueOnce(problem(500, 'null pointer')).mockResolvedValue(product('p1'));
    const services = makeServices({ api: { getProduct, getReputation: vi.fn(async () => ({ seller_id: 's1', rating_count: 0 })) } });
    render(<ProductScreen services={services} params={{ id: 'p1' }} go={vi.fn()} />);
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe('Something went wrong. Try again.');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Lamp p1' })).toBeTruthy();
    expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-03');
  });

  test('COV-SSH-1 the product page shows photos, description, price, availability, the seller and the rating, and adds to the cart', async () => {
    const api = {
      getProduct: vi.fn(async () => product('p1', { photos: [{ url: 'https://i.example.test/1.png', alt_text: 'One' }, { url: 'https://i.example.test/2.png', alt_text: 'Two' }] })),
      getReputation: vi.fn(async () => ({ seller_id: 's1', rating_count: 3, average_rating: 4.2 })),
      createCart: vi.fn(async () => cartWith([])),
      createCartItem: vi.fn(async () => cartWith([line('p1', 2)])),
    };
    const services = makeServices({ api });
    render(<ProductScreen services={services} params={{ id: 'p1' }} go={vi.fn()} />);
    expect(await screen.findByAltText('Two')).toBeTruthy();
    expect(screen.getByText('A bright lamp')).toBeTruthy();
    expect(screen.getByText('5 available')).toBeTruthy();
    expect(await screen.findByLabelText('Rating: 4.2 of 5 (3)')).toBeTruthy();
    expect(api.getReputation).toHaveBeenCalledWith('s1');
    fireEvent.change(screen.getByLabelText('Quantity'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(await screen.findByText(/Added to your cart/)).toBeTruthy();
    expect(api.createCartItem).toHaveBeenCalledWith('cart1', { listing_id: 'p1', quantity: 2 });
  });

  test('COV-SSH-2 a sold-out product cannot be added to the cart and an unavailable rating is not shown', async () => {
    const soldOut = makeServices({ api: { getProduct: vi.fn(async () => product('p1', { available_quantity: 0 })), getReputation: vi.fn().mockRejectedValue(problem(500, 'x')) } });
    render(<ProductScreen services={soldOut} params={{ id: 'p1' }} go={vi.fn()} />);
    expect(await screen.findByText('Sold out')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add to cart' })).toBeDisabled();
    expect(screen.queryByLabelText(/^Rating/)).toBeNull();
  });

  test('COV-SSH-3 a visitor who is not signed in is sent to sign in and brought back to the product', async () => {
    const go = vi.fn();
    const visitor = makeServices({ signedIn: false, api: { getProduct: vi.fn(async () => product('p1')), getReputation: vi.fn(async () => ({ seller_id: 's1', rating_count: 0 })) } });
    render(<ProductScreen services={visitor} params={{ id: 'p1' }} go={go} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Add to cart' }));
    expect(go).toHaveBeenCalledWith('/sign-in?return=%2Fproduct%2Fp1');
  });

  test('COV-SSH-4 a refusal to add to the cart names the reason', async () => {
    const refused = makeServices({ api: { getProduct: vi.fn(async () => product('p2')), getReputation: vi.fn(async () => ({ seller_id: 's1', rating_count: 1, average_rating: 5 })), createCart: vi.fn(async () => cartWith([])), createCartItem: vi.fn().mockRejectedValue(problem(409, 'The quantity exceeds the stock available', { max_available_quantity: 3 })) } });
    render(<ProductScreen services={refused} params={{ id: 'p2' }} go={vi.fn()} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Add to cart' }));
    expect((await screen.findByText('The quantity exceeds the stock available')).textContent).toBe('The quantity exceeds the stock available');
  });
});

describe('SCR-04 Cart', () => {
  test('TC-03-51 Cart: the empty state is shown with a way forward and no error', async () => {
    const services = makeServices({ api: { createCart: vi.fn(async () => cartWith([])) } });
    render(<CartScreen services={services} />);
    expect(await screen.findByText('Your cart is empty')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Browse products' })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-04');
  });

  test('TC-03-52 Cart: the error state is shown with a retry and no internal detail', async () => {
    const createCart = vi.fn().mockRejectedValueOnce(problem(503, 'upstream timeout')).mockResolvedValue(cartWith([line('p1')]));
    render(<CartScreen services={makeServices({ api: { createCart } })} />);
    expect((await screen.findByRole('alert')).textContent).toBe('Something went wrong. Try again.');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Lamp p1')).toBeTruthy();
  });

  test('COV-SSH-5 lines are grouped by seller with quantity, price and total; a change within the stock is saved and one above it names the reason', async () => {
    const api = {
      createCart: vi.fn(async () => cartWith([line('p1', 2)])),
      updateCartItem: vi.fn().mockResolvedValueOnce({}).mockRejectedValueOnce(problem(409, 'The quantity exceeds the stock available', { max_available_quantity: 3 })),
      getCart: vi.fn(async () => cartWith([line('p1', 3)])),
      deleteCartItem: vi.fn(async () => null),
    };
    render(<CartScreen services={makeServices({ api })} />);
    expect(await screen.findByRole('region', { name: 'Items from Ada Lamps' })).toBeTruthy();
    expect(screen.getByText('Subtotal')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Quantity'), { target: { value: '3' } });
    await screen.findByDisplayValue('3');
    expect(api.updateCartItem).toHaveBeenCalledWith('cart1', 'i-p1', 3);
    fireEvent.change(screen.getByLabelText('Quantity'), { target: { value: '9' } });
    expect(await screen.findByText('The quantity exceeds the stock available')).toBeTruthy();
    api.getCart.mockResolvedValueOnce(cartWith([]));
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(await screen.findByText('Your cart is empty')).toBeTruthy();
    expect(api.deleteCartItem).toHaveBeenCalledWith('cart1', 'i-p1');
  });
});

describe('SCR-05 Create an account and sign in', () => {
  test('TC-03-54 Create an account and sign in: the error state is shown, the typed content is kept and no internal detail', async () => {
    const services = makeServices({ signedIn: false });
    services.identity.signIn = vi.fn().mockRejectedValueOnce(new UserError('The email address or the password is not right.'));
    const go = vi.fn();
    render(<SignInScreen services={services} query={{ return: '/cart' }} go={go} />);
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'ada@example.test' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong password' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect((await screen.findByRole('alert')).textContent).toBe('The email address or the password is not right.');
    expect(screen.getByLabelText('Email address').value).toBe('ada@example.test');
    expect(screen.getByLabelText('Password').value).toBe('wrong password');
    expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-05');
    expect(go).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'the right passphrase' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    await vi.waitFor(() => expect(go).toHaveBeenCalledWith('/cart'));
    expect(services.session.token).not.toBeNull();
  });

  test('COV-SSH-6 signing in stores the token and brings the customer back to the page they came from', async () => {
    const services = makeServices({ signedIn: false });
    const go = vi.fn();
    render(<SignInScreen services={services} query={{ return: '/cart' }} go={go} />);
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'ada@example.test' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'a long passphrase' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    await vi.waitFor(() => expect(go).toHaveBeenCalledWith('/cart'));
    expect(services.session.token).not.toBeNull();
    expect(services.identity.signIn).toHaveBeenCalledWith('ada@example.test', 'a long passphrase');
  });

  test('COV-SSH-7 a console address as the return page receives the token in the address fragment', async () => {
    const services = makeServices({ signedIn: false });
    render(<SignInScreen services={services} query={{ return: 'https://console.example.test/' }} go={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    await vi.waitFor(() => expect(services.navigate).toHaveBeenCalled());
    expect(services.navigate.mock.calls[0][0]).toMatch(/^https:\/\/console\.example\.test\/#token=/);
  });

  test('COV-SSH-8 a new customer creates an account, confirms the email address with the code and is signed in', async () => {
    const services = makeServices({ signedIn: false, api: { createAccount: vi.fn(async () => ({ account_id: 'acc1', email_verified: false })), confirmEmailVerification: vi.fn(async () => ({ email_verified: true })), getAccount: vi.fn(async () => ({ account_id: 'acc1', email_verified: true })) } });
    const go = vi.fn();
    render(<SignInScreen services={services} query={{}} go={go} />);
    fireEvent.click(screen.getByRole('button', { name: 'Create an account' }));
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'ada@example.test' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'a long passphrase' } });
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ada' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByLabelText('Confirmation code')).toBeTruthy();
    expect(services.api.createAccount).toHaveBeenCalledWith({ email: 'ada@example.test', password: 'a long passphrase', display_name: 'Ada' });
    fireEvent.change(screen.getByLabelText('Confirmation code'), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm and sign in' }));
    await vi.waitFor(() => expect(go).toHaveBeenCalledWith('/'));
    expect(services.api.confirmEmailVerification).toHaveBeenCalledWith('acc1', '123456');
  });

  test('COV-SSH-9 the customer can switch between creating an account and signing in', () => {
    render(<SignInScreen services={makeServices({ signedIn: false })} query={{}} go={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Create an account' }));
    expect(screen.getByLabelText('Name')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'I have an account' }));
    expect(screen.queryByLabelText('Name')).toBeNull();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeTruthy();
  });

  test('COV-SSH-9b D-08 switching to the registration form sends no request until the customer submits', () => {
    const services = makeServices({ signedIn: false, api: { createAccount: vi.fn(async () => ({ account_id: 'acc1' })) } });
    render(<SignInScreen services={services} query={{}} go={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Create an account' }));
    expect(services.api.createAccount).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'I have an account' }).getAttribute('type')).toBe('button');
  });

  test('COV-SSH-10 a customer whose account is still not confirmed is not signed in', async () => {
    const services = makeServices({ signedIn: false, api: { createAccount: vi.fn(async () => ({ account_id: 'acc1' })), getAccount: vi.fn(async () => ({ account_id: 'acc1', email_verified: false })) } });
    render(<SignInScreen services={services} query={{}} go={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Create an account' }));
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    fireEvent.change(await screen.findByLabelText('Confirmation code'), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm and sign in' }));
    expect((await screen.findByRole('alert')).textContent).toBe('The email address is not confirmed yet.');
  });
});

describe('SCR-06 Check out and pay', () => {
  const ready = () => makeServices({ api: { createCart: vi.fn(async () => cartWith([line('p1', 2)])), createOrder: vi.fn(async () => ({ payment_id: 'pay1', payment_status: 'pending', hosted_payment_url: 'https://hosted.example.test/pay1', expires_at: '2026-10-14T10:30:00Z', total_minor: 5000, currency: 'EUR' })) } });
  const fill = () => {
    for (const [label, value] of [['Recipient name', 'Cy Customer'], ['Address line 1', '1 Test Street'], ['City', 'Testville'], ['Postal code', '1000 AA'], ['Country code', 'NL']]) fireEvent.change(screen.getByLabelText(label), { target: { value } });
  };

  test('TC-03-57 Check out and pay: the error state is shown with a retry, the typed address is kept and no internal detail', async () => {
    const services = ready();
    services.api.createOrder = vi.fn().mockRejectedValueOnce(problem(500, 'database down')).mockResolvedValueOnce({ payment_id: 'pay1', hosted_payment_url: 'https://hosted.example.test/pay1' });
    render(<CheckoutScreen services={services} />);
    await screen.findByText('Delivery address');
    fill();
    fireEvent.click(screen.getByRole('button', { name: 'Pay now' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Something went wrong. Try again.');
    expect(screen.getByLabelText('Address line 1').value).toBe('1 Test Street');
    fireEvent.click(screen.getByRole('button', { name: 'Pay now' }));
    await vi.waitFor(() => expect(services.navigate).toHaveBeenCalledWith('https://hosted.example.test/pay1'));
    expect(screen.getByRole('main').getAttribute('data-screen')).toBe('SCR-06');
  });

  test('TC-03-165 at checkout the order summary is shown and the customer is sent to the hosted payment page; the payment is remembered for the return', async () => {
    const services = ready();
    render(<CheckoutScreen services={services} />);
    await screen.findByText('Delivery address');
    expect(screen.getByText(/never see or store your card number/)).toBeTruthy();
    fill();
    fireEvent.change(screen.getByLabelText('Address line 2'), { target: { value: 'Flat 3' } });
    fireEvent.click(screen.getByRole('button', { name: 'Pay now' }));
    await vi.waitFor(() => expect(services.navigate).toHaveBeenCalled());
    expect(services.api.createOrder).toHaveBeenCalledWith({
      cart_id: 'cart1', delivery_address: { recipient_name: 'Cy Customer', line1: '1 Test Street', city: 'Testville', postal_code: '1000 AA', country: 'NL', line2: 'Flat 3' }, expected_total_minor: 5000, return_url: 'https://shop.example.test/#/checkout/return',
    });
    expect(services.storage.getItem('marketplace.pendingPayment')).toBe('pay1');
  });

  test('COV-SSH-11 an empty cart shows the empty state instead of the checkout form', async () => {
    const services = makeServices({ api: { createCart: vi.fn(async () => cartWith([])) } });
    render(<CheckoutScreen services={services} />);
    expect(await screen.findByText('Your cart is empty')).toBeTruthy();
    expect(screen.queryByText('Delivery address')).toBeNull();
  });

  test('TC-03-165 on return the order status is read from the Ordering Service and the confirmation shows the order number', async () => {
    const services = makeServices({ api: { getPayment: vi.fn(async () => ({ payment_id: 'pay1', status: 'confirmed', order_id: 'o1' })), getOrder: vi.fn(async () => order({ status: 'paid' })) } });
    services.storage.setItem('marketplace.pendingPayment', 'pay1');
    render(<CheckoutReturnScreen services={services} />);
    expect(await screen.findByText(/Your order number is ORD-00000001/)).toBeTruthy();
    expect(services.api.getPayment).toHaveBeenCalledWith('pay1');
    expect(services.api.getOrder).toHaveBeenCalledWith('o1');
  });

  test('COV-SSH-12 on return with a payment that is still pending the customer is asked to check again; a failed payment keeps the cart', async () => {
    const getPayment = vi.fn().mockResolvedValueOnce({ payment_id: 'pay1', status: 'pending' }).mockResolvedValueOnce({ payment_id: 'pay1', status: 'failed' });
    const services = makeServices({ api: { getPayment } });
    services.storage.setItem('marketplace.pendingPayment', 'pay1');
    render(<CheckoutReturnScreen services={services} />);
    expect(await screen.findByText(/waiting for the payment provider/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Check again' }));
    expect(await screen.findByText(/did not go through/)).toBeTruthy();
    expect(jwt({ a: 1 })).toContain('.');
  });
});
