import { useState } from 'react';
import type { StandingsTable } from '../../../src/server/promiedos/parse.js';
import { Chips } from './Chips.js';
import { TeamBadge } from './TeamBadge.js';

// "Grupo A" alone doesn't say of which tournament.
const label = (t: StandingsTable): string => (t.tournament === 'Todos' ? t.name : `${t.tournament} · ${t.name}`);

export function Standings({ tables }: { tables: StandingsTable[] }) {
  const [selected, setSelected] = useState('');
  const table = tables.find((t) => label(t) === selected) ?? tables[0];   // also if a refresh drops the selected one
  return (
    <div className="space-y-3">
      <Chips label="Tabla" options={tables.map(label)} value={label(table)} onChange={setSelected} />
      {/* Focusable so the keyboard can scroll it sideways on a phone. */}
      <div tabIndex={0} role="region" aria-label={label(table)} className="overflow-x-auto rounded-xl border border-line bg-card-low">
        <table className="w-full text-sm whitespace-nowrap">
          <thead className="text-xs text-muted">
            <tr>
              <th scope="col" className="sticky left-0 bg-card-low px-3 py-2 text-left">Equipo</th>
              {table.columns.map((c) => <th key={c.key} scope="col" className="px-3 py-2">{c.title}</th>)}
            </tr>
          </thead>
          <tbody>
            {table.rows.map(({ pos, team, values }) => {
              const boca = team.id === 'igg';
              return (
                <tr key={team.id} className="border-t border-line/60">
                  {/* Solid background on the sticky cell: the scrolled columns pass under it. */}
                  <th scope="row" className={`sticky left-0 px-3 py-2 text-left font-normal ${boca ? 'border-l-4 border-gold bg-card-high font-bold' : 'bg-card-low'}`}>
                    <span className="flex items-center gap-2">
                      <span className={`w-5 text-right ${boca ? 'text-ink-soft' : 'text-muted'}`}>{pos}</span>
                      <TeamBadge size="sm" team={boca ? { boca: true, name: 'Boca Juniors' } : { boca: false, ...team }} />
                      <span className="max-w-36 truncate sm:max-w-none">{team.shortName}</span>
                    </span>
                  </th>
                  {table.columns.map((c) => (
                    <td key={c.key} className={`px-3 py-2 text-center ${boca ? 'bg-card-high font-bold' : ''}`}>{values[c.key] ?? '—'}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
