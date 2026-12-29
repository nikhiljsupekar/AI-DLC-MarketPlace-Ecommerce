import { useEffect, useRef, useState } from 'react';

// Motion helpers. Everything here stays still for people who ask their device for less motion, and where the browser cannot do it.
export const prefersReducedMotion = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Scroll reveal: [ref, visible]. The element is "visible" once it scrolls into view (or at once when there is nothing to wait for).
export function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined' || prefersReducedMotion());
  useEffect(() => {
    if (visible) return undefined;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);
  return [ref, visible];
}

// A number that counts from the value it showed to the new value (ease out). The first value is shown at once.
export function useCountUp(target, enabled, ms = 600) {
  const [value, setValue] = useState(target);
  const shown = useRef(target);
  useEffect(() => {
    if (!enabled || prefersReducedMotion() || shown.current === target) {
      shown.current = target;
      setValue(target);
      return undefined;
    }
    const from = shown.current;
    const began = performance.now();
    let frame;
    const step = (now) => {
      const t = Math.min(1, (now - began) / ms);
      const next = Math.round(from + (target - from) * (1 - (1 - t) ** 3));
      shown.current = next;
      setValue(next);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, enabled, ms]);
  return value;
}
