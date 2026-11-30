import { useEffect, useState } from 'react';
import type { Dashboard, Live } from '../../src/server/dashboard.js';
import { usePolling } from './data.js';
import { Page } from './Page.js';

/** Dev only, `?demo=live`: a sample live match. `import.meta.env.DEV` is false in the build, so it's dropped. */
const useDemoLive = (): Live | null => {
  const [demo, setDemo] = useState<Live | null>(null);
  useEffect(() => {
    if (import.meta.env.DEV && new URLSearchParams(location.search).get('demo') === 'live') {
      void import('./demo.js').then((m) => setDemo(m.demoLive));
    }
  }, []);
  return demo;
};

const useNow = (everyMs: number): Date => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), everyMs);
    return () => clearInterval(timer);
  }, [everyMs]);
  return now;
};

export function App() {
  const dashboard = usePolling<Dashboard>('/api/dashboard', 300_000);
  const live = usePolling<Live>('/api/live', 30_000);   // if it fails, the rest of the page still works
  const now = useNow(30_000);
  const demo = useDemoLive();

  if (dashboard.data) return <Page dashboard={dashboard.data} live={demo ?? live.data} liveStale={!demo && live.error} now={now} />;

  if (dashboard.error) {
    return (
      <main className="grid min-h-screen place-content-center gap-4 p-6 text-center">
        <p role="alert">No pudimos cargar los datos.</p>
        <button type="button" onClick={dashboard.retry} className="rounded-lg border border-gold px-4 py-2 font-bold text-gold">
          Reintentar
        </button>
      </main>
    );
  }

  return (
    <main aria-busy="true" aria-label="Cargando" className="mx-auto grid max-w-7xl gap-6 px-4 py-24 sm:px-6 lg:grid-cols-2">
      {[0, 1].map((i) => <div key={i} className="h-80 animate-pulse rounded-xl bg-card-low motion-reduce:animate-none" />)}
    </main>
  );
}
