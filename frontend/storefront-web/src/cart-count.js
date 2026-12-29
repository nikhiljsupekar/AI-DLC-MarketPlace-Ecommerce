import { useEffect, useState } from 'react';

// The number of items in the cart shown on the header. The truth is the cart itself: the cart screen announces its exact count whenever it loads or changes,
// and adding a product announces the previous count plus the quantity added. The number is kept for the visit (session storage) and tells nothing about other devices.
const KEY = 'cart-count';
const EVENT = 'cart-count';
const store = () => window.sessionStorage;

export function readCount(getStorage = store) {
  try {
    return Number(getStorage().getItem(KEY)) || 0;
  } catch {
    return 0;
  }
}

export function announceCount(count, getStorage = store) {
  try {
    getStorage().setItem(KEY, String(count));
  } catch {
    // Without storage the number is still shown for this page.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: count }));
}

export const announceAdded = (quantity) => announceCount(readCount() + quantity);

// [count, bumps]: bumps grows with every change so that the badge can play its animation again.
export function useCartCount() {
  const [count, setCount] = useState(() => readCount());
  const [bumps, setBumps] = useState(0);
  useEffect(() => {
    const onChange = (event) => {
      setCount(event.detail);
      setBumps((n) => n + 1);
    };
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, []);
  return [count, bumps];
}
