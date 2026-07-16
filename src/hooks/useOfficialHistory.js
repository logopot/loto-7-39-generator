import { useEffect, useState } from 'react';

// Official draw history now lives server-side (functions/api/history.js)
// instead of being statically bundled - the API slices it down to the last
// 10 draws for free-tier users so the full dataset never reaches their browser.
export function useOfficialHistory(userTier) {
  const [draws, setDraws] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    fetch('/api/history', { headers: { 'x-user-tier': userTier } })
      .then((response) => {
        if (!response.ok) throw new Error(`History request failed with HTTP ${response.status}`);
        return response.json();
      })
      .then((payload) => {
        if (cancelled) return;
        setDraws(payload.draws ?? []);
        setTotal(payload.total ?? payload.draws?.length ?? 0);
      })
      .catch((err) => {
        if (!cancelled) console.error('Failed to load official draw history:', err);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userTier]);

  return { draws, total, isLoading };
}
