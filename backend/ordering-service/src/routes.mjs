import { listPage, pageBody, PAGE_QUERY } from './kernel/page.mjs';

// Route table of the Ordering Service: the eleven operations of docs/api/openapi/ordering-service.json
// and the internal order lookup of the Returns and Disputes Service and the Reputation Service.
const CART = { cart_id: { type: 'string', format: 'uuid', required: true, max: 200 } };
const ITEM = { ...CART, item_id: { type: 'string', format: 'uuid', required: true, max: 200 } };
const STATUS = { type: 'string', enum: ['paid', 'shipped', 'delivered', 'cancelled'] };
const ADDRESS = {
  type: 'object',
  required: true,
  fields: {
    recipient_name: { type: 'string', required: true, min: 1, max: 120 },
    line1: { type: 'string', required: true, min: 1, max: 200 },
    line2: { type: 'string', max: 200 },
    city: { type: 'string', required: true, min: 1, max: 100 },
    postal_code: { type: 'string', required: true, min: 1, max: 20 },
    country: { type: 'string', required: true, min: 2, max: 2 },
  },
};
const created = (body, location) => ({ status: 201, body, headers: { location } });

export function buildRoutes(service, store) {
  return [
    {
      op: 'createCart',
      method: 'POST',
      path: '/v1/carts',
      roles: ['customer'],
      idempotent: true,
      body: { currency: { type: 'string', pattern: /^[A-Z]{3}$/ } },
      handler: async ({ caller, body }) => {
        const cart = await service.createCart(caller, body.currency);
        return created(cart, `/v1/carts/${cart.cart_id}`);
      },
    },
    { op: 'getCart', method: 'GET', path: '/v1/carts/{cart_id}', roles: ['customer'], params: CART, handler: async ({ caller, params }) => ({ status: 200, body: await service.getCart(caller, params.cart_id) }) },
    {
      op: 'createCartItem',
      method: 'POST',
      path: '/v1/carts/{cart_id}/items',
      roles: ['customer'],
      idempotent: true,
      params: CART,
      body: { listing_id: { type: 'string', format: 'uuid', required: true, max: 200 }, quantity: { type: 'integer', required: true, min: 1, max: 99 } },
      handler: async ({ caller, params, body }) => created(await service.addItem(caller, params.cart_id, body), `/v1/carts/${params.cart_id}`),
    },
    {
      op: 'updateCartItem',
      method: 'PATCH',
      path: '/v1/carts/{cart_id}/items/{item_id}',
      roles: ['customer'],
      params: ITEM,
      body: { quantity: { type: 'integer', required: true, min: 1, max: 99 } },
      handler: async ({ caller, params, body }) => ({ status: 200, body: await service.changeItem(caller, params.cart_id, params.item_id, body.quantity) }),
    },
    { op: 'deleteCartItem', method: 'DELETE', path: '/v1/carts/{cart_id}/items/{item_id}', roles: ['customer'], params: ITEM, handler: async ({ caller, params }) => service.removeItem(caller, params.cart_id, params.item_id) },
    {
      op: 'createOrder',
      method: 'POST',
      path: '/v1/orders',
      roles: ['customer'],
      idempotent: true,
      body: {
        cart_id: { type: 'string', format: 'uuid', required: true, max: 200 },
        delivery_address: ADDRESS,
        expected_total_minor: { type: 'integer', required: true, min: 0 },
        return_url: { type: 'string', required: true, max: 2000 },
      },
      handler: async ({ caller, body }) => {
        const started = await service.checkout(caller, body);
        return { status: 202, body: started, headers: { location: `/v1/payments/${started.payment_id}` } };
      },
    },
    {
      op: 'listOrders',
      method: 'GET',
      path: '/v1/orders',
      roles: ['customer'],
      query: { ...PAGE_QUERY, status: STATUS },
      handler: async ({ caller, query }) => {
        const page = await listPage(store, 'orders', query, service.customerOrders(caller, query));
        return { status: 200, body: pageBody(await Promise.all(page.items.map(service.orderView)), page.next) };
      },
    },
    { op: 'getOrder', method: 'GET', path: '/v1/orders/{order_id}', roles: ['customer', 'operator'], params: { order_id: { type: 'string', format: 'uuid', required: true, max: 200 } }, handler: async ({ caller, params }) => ({ status: 200, body: await service.getOrder(caller, params.order_id) }) },
    {
      op: 'listSellerOrders',
      method: 'GET',
      path: '/v1/seller-orders',
      roles: ['seller'],
      query: { ...PAGE_QUERY, status: STATUS },
      handler: async ({ caller, query }) => {
        const page = await listPage(store, 'seller_orders', query, service.sellerOrdersQuery(caller, query));
        return { status: 200, body: pageBody(await Promise.all(page.items.map(service.sellerOrderView)), page.next) };
      },
    },
    { op: 'getSellerOrder', method: 'GET', path: '/v1/seller-orders/{seller_order_id}', roles: ['seller'], params: { seller_order_id: { type: 'string', format: 'uuid', required: true, max: 200 } }, handler: async ({ caller, params }) => ({ status: 200, body: await service.getSellerOrder(caller, params.seller_order_id) }) },
    {
      op: 'createShipment',
      method: 'POST',
      path: '/v1/seller-orders/{seller_order_id}/shipments',
      roles: ['seller'],
      idempotent: true,
      params: { seller_order_id: { type: 'string', format: 'uuid', required: true, max: 200 } },
      body: { carrier: { type: 'string', required: true, min: 1, max: 60 }, tracking_reference: { type: 'string', required: true, min: 1, max: 100 } },
      handler: async ({ caller, params, body }) => created(await service.ship(caller, params.seller_order_id, body), `/v1/seller-orders/${params.seller_order_id}`),
    },
    { op: 'internalOrder', method: 'GET', path: '/internal/v1/orders/{order_id}', internal: true, params: { order_id: { type: 'string', format: 'uuid', required: true, max: 200 } }, handler: async ({ params }) => ({ status: 200, body: await service.orderForService(params.order_id) }) },
  ];
}
