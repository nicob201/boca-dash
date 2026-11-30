import type { Dashboard, Live } from '../../src/server/dashboard.js';
import { Footer } from './components/Footer.js';
import { Header } from './components/Header.js';
import { LastResult } from './components/LastResult.js';
import { NextMatch } from './components/NextMatch.js';

/** The whole page from its data: no fetching here, so tests can render any state. */
export function Page({ dashboard, now }: { dashboard: Dashboard; live: Live | null; now: Date }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-6 sm:px-6">
        <div className="grid items-start gap-6 lg:grid-cols-2">
          {dashboard.next && <NextMatch match={dashboard.next} now={now} />}
          {dashboard.last && <LastResult match={dashboard.last} />}
        </div>
      </main>
      <Footer />
    </div>
  );
}
