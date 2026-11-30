import type { Kpis as Numbers } from '../../../src/server/db/stats.js';
import { ResultChip } from './ResultChip.js';

const TILES = [
  ['Partidos jugados', 'played'], ['Ganados', 'won'], ['Empatados', 'drawn'], ['Perdidos', 'lost'],
  ['Goles a favor', 'goalsFor'], ['Goles en contra', 'goalsAgainst'], ['Vallas invictas', 'cleanSheets'],
] as const;

const tile = 'rounded-xl border border-line bg-card-low p-4';

export function Kpis({ kpis }: { kpis: Numbers }) {
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {TILES.map(([label, key]) => (
        <div key={key} className={tile}>
          <dt className="text-xs text-muted">{label}</dt>
          <dd className="font-condensed text-4xl font-bold">{kpis[key]}</dd>
        </div>
      ))}
      <div className={tile}>
        <dt className="text-xs text-muted">Racha (últimos 5)</dt>
        <dd className="mt-2 flex flex-wrap gap-0.5 sm:gap-1">
          {kpis.streak.map((result, i) => <ResultChip key={i} result={result} />)}
        </dd>
      </div>
    </dl>
  );
}
