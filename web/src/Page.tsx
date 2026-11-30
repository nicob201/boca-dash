import { useState } from 'react';
import type { Dashboard, Live } from '../../src/server/dashboard.js';
import { Chips } from './components/Chips.js';
import { Footer } from './components/Footer.js';
import { Header } from './components/Header.js';
import { History } from './components/History.js';
import { Kpis } from './components/Kpis.js';
import { LastResult } from './components/LastResult.js';
import { Leaders } from './components/Leaders.js';
import { LiveBoard } from './components/LiveBoard.js';
import { NextMatch } from './components/NextMatch.js';
import { Pitch } from './components/Pitch.js';
import { Section } from './components/Section.js';
import { Squad } from './components/Squad.js';
import { Standings } from './components/Standings.js';

/** The whole page from its data: no fetching here, so tests can render any state. */
interface Props { dashboard: Dashboard; live: Live | null; liveStale?: boolean; now: Date }

export function Page({ dashboard, live, liveStale = false, now }: Props) {
  const playing = live?.live ? live.match : null;
  const { season, standings, matches, squad } = dashboard;
  const options = ['Todos', ...dashboard.tournaments];
  const [selected, setSelected] = useState('Todos');
  const tournament = options.includes(selected) ? selected : 'Todos';
  const kpis = dashboard.kpis[tournament];

  // Only what has data gets a section, and only those get a link in the header.
  const links = [
    kpis && { id: 'temporada', label: 'Estadísticas' },
    standings.length > 0 && { id: 'posiciones', label: 'Posiciones' },
    matches.length > 0 && { id: 'historial', label: 'Historial' },
    squad.length > 0 && { id: 'plantel', label: 'Plantel' },
  ].filter((link) => !!link);

  return (
    <div className="flex min-h-screen flex-col">
      <Header links={links} />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-6 sm:px-6">
        <div className="grid items-start gap-6 lg:grid-cols-2">
          {playing ? (
            <>
              <LiveBoard match={playing} stale={liveStale} />
              {playing.lineup && <Pitch {...playing.lineup} />}
            </>
          ) : (
            <>
              {dashboard.next && <NextMatch match={dashboard.next} now={now} />}
              {dashboard.last && <LastResult match={dashboard.last} />}
            </>
          )}
        </div>

        {kpis && (
          <Section id="temporada" title={`Temporada ${season}`}>
            <Chips label="Torneo" options={options} value={tournament} onChange={setSelected} />
            <Kpis kpis={kpis} />
            <div className="grid gap-6 pt-3 md:grid-cols-2">
              <Leaders title="Goleadores" unit="goles" list={(dashboard.scorers[tournament] ?? []).map((p) => ({ name: p.name, total: p.goals }))} />
              <Leaders title="Asistencias" unit="asistencias" list={(dashboard.assists[tournament] ?? []).map((p) => ({ name: p.name, total: p.assists }))} />
            </div>
          </Section>
        )}
        {standings.length > 0 && <Section id="posiciones" title="Posiciones"><Standings tables={standings} /></Section>}
        {matches.length > 0 && <Section id="historial" title="Historial"><History matches={matches} options={options} /></Section>}
        {squad.length > 0 && <Section id="plantel" title="Plantel"><Squad groups={squad} /></Section>}
      </main>
      <Footer />
    </div>
  );
}
