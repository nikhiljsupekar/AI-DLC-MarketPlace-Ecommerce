// Prices come from one currency setting (D4): the amount is in minor units and the currency is a code.
// Rupees are written the Indian way (lakhs and crores: 1,23,456.00); other currencies in the English style.
const LOCALES = { INR: 'en-IN' };

export function formatMoney(minor, currency) {
  return new Intl.NumberFormat(LOCALES[currency] || 'en', { style: 'currency', currency }).format(minor / 100);
}

export const formatDate = (iso) => new Date(iso).toISOString().slice(0, 10);

export const formatDateTime = (iso) => `${new Date(iso).toISOString().slice(0, 10)} ${new Date(iso).toISOString().slice(11, 16)}`;

export const MIN_REASON = 10;

// The reason of an operator action has at least 10 characters (audited for 12 months).
export const reasonIsValid = (text) => text.trim().length >= MIN_REASON;
