import { useEffect, useRef, useState } from 'react';

// Loads data for a screen and reports its state: loading, error (with the failure), or ready. `reload` tries again.
// A slower earlier request never overwrites the result of a later one.
export function useResource(loader, deps) {
  const [state, setState] = useState({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const latest = useRef(0);
  useEffect(() => {
    latest.current += 1;
    const mine = latest.current;
    setState({ status: 'loading' });
    loader().then(
      (data) => mine === latest.current && setState({ status: 'ready', data }),
      (error) => mine === latest.current && setState({ status: 'error', error }),
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);
  return { ...state, reload: () => setAttempt((n) => n + 1) };
}
