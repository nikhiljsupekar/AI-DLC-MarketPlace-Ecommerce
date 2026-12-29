// Colour themes (brands) a visitor can switch between. The first one is the default and is the base design (no attribute on the page);
// the others are the colour sets `[data-brand="<id>"]` of styles/app.css. The choice is kept in the browser, and a browser that refuses storage still works.
export const BRANDS = [
  { id: 'emerald', label: 'Emerald and sand', swatch: ['#047857', '#faf7f2'] },
  { id: 'indigo', label: 'Indigo and coral', swatch: ['#4338ca', '#ff7a6b'] },
  { id: 'terracotta', label: 'Terracotta and cream', swatch: ['#c2410c', '#fbf5ec'] },
];

const KEY = 'brand';
const DEFAULT_BRAND = BRANDS[0].id;

// getStorage is a function so that a browser that throws when storage is touched is handled too.
export function readBrand(getStorage) {
  try {
    const id = getStorage().getItem(KEY);
    return BRANDS.some((b) => b.id === id) ? id : DEFAULT_BRAND;
  } catch {
    return DEFAULT_BRAND;
  }
}

export function saveBrand(getStorage, id) {
  try {
    getStorage().setItem(KEY, id);
  } catch {
    // The choice then lasts for this visit only.
  }
}

export function applyBrand(root, id) {
  if (id === DEFAULT_BRAND) delete root.dataset.brand;
  else root.dataset.brand = id;
}
