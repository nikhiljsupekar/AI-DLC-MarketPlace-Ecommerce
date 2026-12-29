// DEV ONLY. Fills the dev marketplace with sample categories and products through the real API (gateway), so search and browsing have something to show.
// It signs in as an operator (creates the categories and the commission) and as an approved seller (creates, photographs and publishes the listings).
// Usage (PowerShell or bash), after infra/tools/grant-operator-dev.mjs and a seller approval:
//   GATEWAY=https://... API_KEY=... OPERATOR_EMAIL=... OPERATOR_PASSWORD=... SELLER_EMAIL=... SELLER_PASSWORD=... node infra/tools/seed-dev-catalogue.mjs
// Running it twice creates the listings twice (categories that exist are reused); set REPLACE_EXISTING=1 to have the operator remove every published listing first.
// Photos: infra/tools/seed-photos/<product slug>.jpg when present (free Pexels photos, see CREDITS.md), otherwise a plain coloured square.
import { randomUUID } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import { existsSync, readFileSync } from 'node:fs';

const env = (name) => {
  const value = process.env[name];
  if (!value) {
    console.error(`Set ${name}`);
    process.exit(2);
  }
  return value;
};
const GATEWAY = env('GATEWAY').replace(/\/$/, '');
const API_KEY = env('API_KEY');

const CATEGORIES = ['Home & Living', 'Electronics', 'Fashion', 'Books', 'Sports & Outdoors', 'Toys & Games'];

// [category, title, description, price in paise (rupees times 100), stock, colour]
const PRODUCTS = [
  ['Home & Living', 'Ceramic table lamp', 'Hand-glazed ceramic base with a warm linen shade. Soft light for a reading corner or bedside.', 149900, 14, [214, 168, 96]],
  ['Home & Living', 'Oak serving board', 'Solid oak board with a juice groove, finished with food-safe oil. Good for bread and cheese.', 89900, 25, [176, 128, 78]],
  ['Home & Living', 'Wool throw blanket', 'Soft woven wool blanket with a fringe, 130 by 170 cm, in warm terracotta. Machine washable at 30 degrees.', 249900, 18, [150, 150, 158]],
  ['Home & Living', 'Scented soy candle', 'Hand-poured soy wax candle with a cedar and amber scent. About 40 hours of burn time.', 49900, 60, [196, 120, 92]],
  ['Electronics', 'Wireless earbuds', 'Bluetooth earbuds with noise reduction, 24 hours of playback with the case and a USB-C charge.', 199900, 40, [58, 74, 98]],
  ['Electronics', 'Portable speaker', 'Water-resistant speaker with clear sound and a 12 hour battery. Fits in a bag.', 249900, 32, [44, 110, 120]],
  ['Electronics', 'USB-C charging cable', 'Braided 2 metre cable for fast charging and data. Works with phones, tablets and laptops.', 39900, 150, [70, 70, 76]],
  ['Electronics', 'Mechanical keyboard', 'Compact tenkeyless keyboard with quiet tactile switches and a detachable cable.', 399900, 20, [96, 82, 140]],
  ['Fashion', 'Cotton t-shirt', 'Heavy organic cotton t-shirt in a relaxed fit. Pre-washed so it keeps its shape.', 59900, 80, [88, 140, 116]],
  ['Fashion', 'Canvas backpack', 'Roomy canvas backpack with a padded laptop sleeve and leather trims.', 179900, 22, [128, 104, 70]],
  ['Fashion', 'Leather belt', 'Full-grain leather belt with a brushed metal buckle. Ages well and lasts for years.', 99900, 35, [112, 70, 48]],
  ['Books', 'The Quiet Garden', 'A novel about a small town, an old orchard and the people who look after it. Paperback, 320 pages.', 34900, 45, [96, 140, 90]],
  ['Books', 'Cooking for One', 'Seventy simple recipes in small portions, with a shopping list for every week. Hardcover.', 59900, 28, [200, 120, 74]],
  ['Books', 'A Short History of Maps', 'How people drew the world, from clay tablets to satellites. Illustrated paperback.', 44900, 30, [90, 120, 160]],
  ['Sports & Outdoors', 'Yoga mat', 'Non-slip natural rubber mat, 5 mm thick, with a carrying strap.', 89900, 26, [120, 76, 130]],
  ['Sports & Outdoors', 'Insulated water bottle', 'Stainless steel bottle, 750 ml. Keeps drinks cold for 24 hours or hot for 12.', 69900, 70, [60, 130, 170]],
  ['Toys & Games', 'Wooden building blocks', 'Set of 60 sanded beech blocks in a cotton bag. Safe for ages 2 and up.', 79900, 24, [230, 180, 70]],
  ['Toys & Games', 'Family card game', 'A quick card game for two to six players, ages 8 and up. Rules fit on one card.', 34900, 55, [210, 90, 90]],
];

// A solid-colour PNG, built in memory.
function png([r, g, b], size = 480) {
  const crc = (buffer) => {
    let c;
    let crcValue = 0xffffffff;
    for (const byte of buffer) {
      c = (crcValue ^ byte) & 0xff;
      for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcValue = (crcValue >>> 8) ^ c;
    }
    return (crcValue ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc(body), body.length + 4);
    return out;
  };
  const row = Buffer.alloc(1 + size * 3);
  for (let x = 0; x < size; x += 1) {
    row[1 + x * 3] = r;
    row[2 + x * 3] = g;
    row[3 + x * 3] = b;
  }
  const raw = Buffer.concat(Array.from({ length: size }, () => row));
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

async function signIn(email, password) {
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) });
  const body = await res.json();
  if (!res.ok) throw new Error(`sign-in of ${email} failed: ${JSON.stringify(body.error || body)}`);
  return body.idToken;
}

async function api(token, method, path, body) {
  const res = await fetch(`${GATEWAY}${path}`, { method, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', 'idempotency-key': randomUUID() }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  const json = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${text.slice(0, 300)}`);
  return json;
}

const operator = await signIn(env('OPERATOR_EMAIL'), env('OPERATOR_PASSWORD'));
const seller = await signIn(env('SELLER_EMAIL'), env('SELLER_PASSWORD'));

const existing = await api(operator, 'GET', '/v1/categories?page_size=100');
const byName = new Map(existing.items.map((c) => [c.name, c.category_id]));
for (const [index, name] of CATEGORIES.entries()) {
  if (byName.has(name)) continue;
  const created = await api(operator, 'POST', '/v1/categories', { name, display_order: index });
  byName.set(name, created.category_id);
  console.log(`category: ${name}`);
}

const commissions = await api(operator, 'GET', '/v1/commissions');
if (!commissions.items || commissions.items.length === 0) {
  await api(operator, 'POST', '/v1/commissions', { rate_percent: 10, reason: 'Starting commission rate for the dev marketplace' });
  console.log('commission: 10 percent');
}

if (process.env.REPLACE_EXISTING === '1') {
  const current = await api(operator, 'GET', '/v1/products?page_size=100');
  for (const product of current.items) {
    await api(operator, 'POST', `/v1/listings/${product.product_id}/removals`, { reason: 'Replaced by the new dev sample products' });
    console.log(`removed: ${product.title}`);
  }
}

const slugOf = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

for (const [category, title, description, price, stock, colour] of PRODUCTS) {
  const listing = await api(seller, 'POST', '/v1/listings', { title, description, category_id: byName.get(category), price_minor: price, stock_quantity: stock });
  const file = new URL(`./seed-photos/${slugOf(title)}.jpg`, import.meta.url);
  const real = existsSync(file);
  const image = real ? readFileSync(file) : png(colour);
  const contentType = real ? 'image/jpeg' : 'image/png';
  const link = await api(seller, 'POST', `/v1/listings/${listing.listing_id}/photos`, { file_name: `${slugOf(title)}.${real ? 'jpg' : 'png'}`, content_type: contentType, size_bytes: image.length, alt_text: title });
  const upload = await fetch(link.upload_url, { method: 'PUT', headers: { 'content-type': contentType, 'x-goog-content-length-range': '0,5242880' }, body: image });
  if (!upload.ok) throw new Error(`photo upload of "${title}" failed: ${upload.status} ${(await upload.text()).slice(0, 300)}`);
  const current = await api(seller, 'GET', `/v1/listings/${listing.listing_id}`);
  await api(seller, 'PUT', `/v1/listings/${listing.listing_id}/publication`, { listing_version: current.version });
  console.log(`published: ${title} (Rs ${(price / 100).toFixed(2)})`);
}
console.log('done');
