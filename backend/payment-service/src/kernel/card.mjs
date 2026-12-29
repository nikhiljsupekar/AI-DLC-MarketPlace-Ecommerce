// No card data is accepted, stored or logged (SC-7, NFR-8): card entry happens only on the payment provider's hosted page.
// A run of 13 to 19 digits, optionally separated by spaces or hyphens, that passes the Luhn check is treated as a card number.
const CANDIDATE = /(?:\d[ -]?){13,19}/g;

function luhn(digits) {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let d = digits.charCodeAt(i) - 48;
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

export function containsCardNumber(text) {
  for (const match of text.match(CANDIDATE) || []) {
    const digits = match.replace(/[ -]/g, '');
    if (digits.length >= 13 && digits.length <= 19 && luhn(digits)) return true;
  }
  return false;
}

// A plain UUID can hold a long run of digits that passes the Luhn check by chance. The value of a field that the route declares as a UUID is an identifier, never card data,
// so those values are taken out before the scan; every other value, and every UUID-shaped value of any other field, is still scanned.
const UUID_VALUE = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}';

function idFieldNames(fields, found = new Set()) {
  for (const [name, spec] of Object.entries(fields)) {
    if (spec.format === 'uuid') found.add(name);
    if (spec.fields) idFieldNames(spec.fields, found);
    if (spec.items && spec.items.fields) idFieldNames(spec.items.fields, found);
  }
  return found;
}

export function containsCardNumberOutsideIds(raw, specs) {
  let text = raw;
  for (const name of idFieldNames(specs)) text = text.replace(new RegExp(`("${name}"\\s*:\\s*)"${UUID_VALUE}"`, 'g'), '$1"id"');
  return containsCardNumber(text);
}
