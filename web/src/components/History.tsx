import { useState } from 'react';
import type { Match } from '../../../src/server/db/stats.js';
import { byTournament, formatDay, teams } from '../format.js';
import { Chips } from './Chips.js';
import { ResultChip } from './ResultChip.js';
import { TeamBadge } from './TeamBadge.js';

export function History({ matches, options }: { matches: Match[]; options: string[] }) {
  const [selected, setSelected] = useState('Todos');
  const value = options.includes(selected) ? selected : 'Todos';
  return (
    <div className="space-y-3">
      <Chips label="Torneo del historial" options={options} value={value} onChange={setSelected} />
      {/* A scroll box instead of pagination: a season is ~60 matches. */}
      <ul tabIndex={0} aria-label="Partidos" className="max-h-[32rem] overflow-y-auto rounded-xl border border-line bg-card-low">
        {byTournament(matches, value).map((m) => {
          const [home, away] = teams(m);
          const rival = home.boca ? away : home;
          return (
            <li key={m.id} className="flex items-center gap-3 border-b border-line/60 px-3 py-3">
              {m.result && <ResultChip result={m.result} />}
              <TeamBadge size="sm" team={rival} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{home.name} vs {away.name}</p>
                <p className="text-xs text-muted first-letter:uppercase">
                  {[formatDay(m.startsAt), m.competition, m.round].filter(Boolean).join(' · ')}
                </p>
              </div>
              <p className="text-right font-condensed text-2xl font-bold whitespace-nowrap">
                {m.score ? `${m.score.home} - ${m.score.away}` : '–'}
                {m.penalties && <span className="block text-xs text-muted">pen. {m.penalties.home} - {m.penalties.away}</span>}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
