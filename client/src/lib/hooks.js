import { useEffect, useRef, useState } from 'react';

/**
 * Poll `fetcher` every `intervalMs`. Restarts when `key` changes.
 * Previous data is kept while a refetch is in flight so the UI doesn't flicker.
 */
export function usePolling(fetcher, intervalMs = 8000, key = '') {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const fnRef = useRef(fetcher);
  fnRef.current = fetcher;

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const load = async () => {
      try {
        const d = await fnRef.current();
        if (alive) {
          setData(d);
          setError(null);
        }
      } catch (e) {
        if (alive) setError(e);
      } finally {
        if (alive) setLoading(false);
      }
    };
    load();
    const t = setInterval(load, intervalMs);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [key, intervalMs]);

  return { data, error, loading };
}
