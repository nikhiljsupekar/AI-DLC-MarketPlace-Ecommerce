import { useEffect, useState } from 'react';

// A small hash router: the address #/orders/o1 matches the route '/orders/:id' and gives { id: 'o1' }.
export function matchRoute(routes, path) {
  const [clean] = path.split('?');
  for (const route of routes) {
    const names = [];
    const pattern = route.path.replace(/:([a-z_]+)/g, (_, name) => {
      names.push(name);
      return '([^/]+)';
    });
    const found = new RegExp(`^${pattern}$`).exec(clean);
    if (found) return { route, params: Object.fromEntries(names.map((n, i) => [n, decodeURIComponent(found[i + 1])])) };
  }
  return null;
}

export const queryOf = (path) => Object.fromEntries(new URLSearchParams(path.includes('?') ? path.slice(path.indexOf('?') + 1) : ''));

const current = () => window.location.hash.replace(/^#/, '') || '/';

export function useHashPath() {
  const [path, setPath] = useState(current);
  useEffect(() => {
    const onChange = () => setPath(current());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return path;
}

export const go = (path) => {
  window.location.hash = path;
};
