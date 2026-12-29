import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { BRANDS, applyBrand, readBrand, saveBrand } from '../../../src/shared/brand.js';
import { prefersReducedMotion, useCountUp, useReveal } from '../../../src/shared/motion.js';
import { PriceDisplay, ThemePicker, Toast } from '../../../src/shared/ui.jsx';

const memory = (initial = {}) => {
  const data = new Map(Object.entries(initial));
  return { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, v) };
};
const reduceMotion = (reduce) => vi.stubGlobal('matchMedia', () => ({ matches: reduce }));

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-brand');
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('colour themes', () => {
  test('COV-SUI-20 the saved theme is read when it is one of ours, the default otherwise, and a browser that refuses storage still works', () => {
    expect(readBrand(() => memory({ brand: 'indigo' }))).toBe('indigo');
    expect(readBrand(() => memory({ brand: 'neon' }))).toBe('emerald');
    expect(readBrand(() => memory())).toBe('emerald');
    expect(readBrand(() => { throw new Error('blocked'); })).toBe('emerald');
    const store = memory();
    saveBrand(() => store, 'terracotta');
    expect(store.getItem('brand')).toBe('terracotta');
    expect(() => saveBrand(() => { throw new Error('blocked'); }, 'indigo')).not.toThrow();
  });

  test('COV-SUI-21 a theme is applied as an attribute of the page and the default theme removes it', () => {
    applyBrand(document.documentElement, 'indigo');
    expect(document.documentElement.dataset.brand).toBe('indigo');
    applyBrand(document.documentElement, 'emerald');
    expect(document.documentElement.dataset.brand).toBeUndefined();
    expect(BRANDS.map((b) => b.id)).toEqual(['emerald', 'indigo', 'terracotta']);
  });

  test('COV-SUI-22 the switcher shows one button per theme, applies the one pressed and remembers it', () => {
    render(<ThemePicker />);
    const group = screen.getByRole('group', { name: 'Colour theme' });
    expect(group.querySelectorAll('button')).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Emerald and sand' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Indigo and coral' }));
    expect(document.documentElement.dataset.brand).toBe('indigo');
    expect(localStorage.getItem('brand')).toBe('indigo');
    expect(screen.getByRole('button', { name: 'Indigo and coral' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Emerald and sand' }).getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(screen.getByRole('button', { name: 'Emerald and sand' }));
    expect(document.documentElement.dataset.brand).toBeUndefined();
  });

  test('COV-SUI-23 a saved theme is applied when the page opens, and the switcher works without storage', () => {
    localStorage.setItem('brand', 'terracotta');
    const first = render(<ThemePicker />);
    expect(document.documentElement.dataset.brand).toBe('terracotta');
    first.unmount();
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    document.documentElement.removeAttribute('data-brand');
    render(<ThemePicker />);
    fireEvent.click(screen.getByRole('button', { name: 'Indigo and coral' }));
    expect(document.documentElement.dataset.brand).toBe('indigo');
  });
});

describe('motion', () => {
  test('COV-SUI-24 reduced motion is read from the device and a browser without the setting counts as not reduced', () => {
    reduceMotion(true);
    expect(prefersReducedMotion()).toBe(true);
    reduceMotion(false);
    expect(prefersReducedMotion()).toBe(false);
    vi.stubGlobal('matchMedia', undefined);
    expect(prefersReducedMotion()).toBe(false);
  });

  test('COV-SUI-25 an element is revealed when it scrolls into view and at once when the browser cannot watch it or the person wants less motion', () => {
    const watchers = [];
    class Watcher {
      constructor(callback) { this.callback = callback; this.disconnect = vi.fn(); this.observe = vi.fn(); watchers.push(this); }
    }
    function Probe() {
      const [ref, visible] = useReveal();
      return <div ref={ref} data-testid="probe" data-visible={String(visible)} />;
    }
    reduceMotion(false);
    vi.stubGlobal('IntersectionObserver', Watcher);
    const first = render(<Probe />);
    expect(screen.getByTestId('probe').dataset.visible).toBe('false');
    expect(watchers[0].observe).toHaveBeenCalledTimes(1);
    act(() => watchers[0].callback([{ isIntersecting: false }]));
    expect(screen.getByTestId('probe').dataset.visible).toBe('false');
    act(() => watchers[0].callback([{ isIntersecting: true }]));
    expect(screen.getByTestId('probe').dataset.visible).toBe('true');
    expect(watchers[0].disconnect).toHaveBeenCalled();
    first.unmount();
    const second = render(<Probe />);
    second.unmount();
    expect(watchers[1].disconnect).toHaveBeenCalled();
    reduceMotion(true);
    const reduced = render(<Probe />);
    expect(screen.getByTestId('probe').dataset.visible).toBe('true');
    reduced.unmount();
    vi.stubGlobal('IntersectionObserver', undefined);
    reduceMotion(false);
    render(<Probe />);
    expect(screen.getByTestId('probe').dataset.visible).toBe('true');
  });

  test('COV-SUI-26 a number counts to its new value, shows the first value at once and jumps when counting is off or the person wants less motion', () => {
    const frames = [];
    vi.stubGlobal('requestAnimationFrame', (callback) => { frames.push(callback); return frames.length; });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.spyOn(performance, 'now').mockReturnValue(1000);
    reduceMotion(false);
    const { result, rerender, unmount } = renderHook(({ target, enabled }) => useCountUp(target, enabled), { initialProps: { target: 1000, enabled: true } });
    expect(result.current).toBe(1000);
    rerender({ target: 2000, enabled: true });
    expect(result.current).toBe(1000);
    act(() => frames.shift()(1300));
    expect(result.current).toBeGreaterThan(1000);
    expect(result.current).toBeLessThan(2000);
    act(() => frames.shift()(1600));
    expect(result.current).toBe(2000);
    rerender({ target: 3000, enabled: false });
    expect(result.current).toBe(3000);
    rerender({ target: 3000, enabled: true });
    expect(result.current).toBe(3000);
    reduceMotion(true);
    rerender({ target: 4000, enabled: true });
    expect(result.current).toBe(4000);
    reduceMotion(false);
    rerender({ target: 5000, enabled: true });
    unmount();
    expect(cancelAnimationFrame).toHaveBeenCalled();
  });

  test('COV-SUI-27 a price counts to a new amount only when asked to, and an unchanged price shows at once', () => {
    const frames = [];
    vi.stubGlobal('requestAnimationFrame', (callback) => { frames.push(callback); return frames.length; });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.spyOn(performance, 'now').mockReturnValue(0);
    reduceMotion(false);
    const plain = render(<PriceDisplay minor={1000} currency="EUR" />);
    expect(screen.getByText('€10.00')).toBeTruthy();
    plain.rerender(<PriceDisplay minor={2000} currency="EUR" />);
    expect(screen.getByText('€20.00')).toBeTruthy();
    plain.unmount();
    const live = render(<PriceDisplay minor={1000} currency="EUR" animate />);
    expect(screen.getByText('€10.00')).toBeTruthy();
    live.rerender(<PriceDisplay minor={2000} currency="EUR" animate />);
    expect(screen.getByText('€10.00')).toBeTruthy();
    act(() => frames.shift()(600));
    expect(screen.getByText('€20.00')).toBeTruthy();
  });

  test('COV-SUI-28 a toast closes itself after its time, shows the time left and does not close after it was removed', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const shown = render(<Toast kind="success" onClose={onClose}>Done</Toast>);
    expect(screen.getByRole('alert').className).toContain('alert-floating');
    expect(shown.container.querySelector('.toast-bar').style.animationDuration).toBe('6000ms');
    act(() => vi.advanceTimersByTime(5999));
    expect(onClose).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onClose).toHaveBeenCalledTimes(1);
    shown.unmount();
    const later = vi.fn();
    const gone = render(<Toast kind="info" onClose={later} ms={1000}>Soon</Toast>);
    gone.unmount();
    act(() => vi.advanceTimersByTime(2000));
    expect(later).not.toHaveBeenCalled();
  });
});
