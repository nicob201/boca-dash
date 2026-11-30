import { useCallback, useEffect, useState } from 'react';

export interface Remote<T> { data: T | null; error: boolean }

/** A failed request never erases what's already on screen. */
export const settle = <T>(prev: Remote<T>, r: { ok: true; data: T } | { ok: false }): Remote<T> =>
  r.ok ? { data: r.data, error: false } : { data: prev.data, error: true };

// ponytail: two GETs don't justify TanStack Query; add it if we need a shared cache, retries or more queries.
/** GETs `url` now and every `everyMs`, pausing while the tab is hidden. */
export function usePolling<T>(url: string, everyMs: number): Remote<T> & { retry: () => void } {
  const [state, setState] = useState<Remote<T>>({ data: null, error: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`${url} → ${res.status}`);
        const data = (await res.json()) as T;
        if (alive) setState((s) => settle(s, { ok: true, data }));
      } catch (e) {
        console.error(e);
        if (alive) setState((s) => settle(s, { ok: false }));
      }
    };
    const tick = () => { if (!document.hidden) void load(); };
    void load();
    const timer = setInterval(tick, everyMs);
    document.addEventListener('visibilitychange', tick);   // back to the tab: refresh at once
    return () => {
      alive = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [url, everyMs, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, retry };
}
