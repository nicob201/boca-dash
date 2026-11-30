import type { Goal, MatchInfo, MatchStat } from '../../../src/server/promiedos/parse.js';

// The ones we show, in this order; promiedos doesn't always send all of them.
const SHOWN = ['Posesión', 'Total Remates', 'Remates al arco', 'Saques de Esquina', 'Faltas', 'Tarjetas Amarillas', 'Tarjetas Rojas'];

const Goals = ({ goals }: { goals: Goal[] }) => (
  <ul>
    {goals.map((g, i) => (
      <li key={i}><span aria-hidden="true">⚽ </span>{g.player} <span className="text-muted">{g.minute}</span></li>
    ))}
  </ul>
);

/** Goals, stats and match info; whatever didn't come isn't drawn. Home on the left everywhere. */
export function MatchExtras({ goals, stats, info }: { goals: Goal[]; stats: MatchStat[]; info: MatchInfo }) {
  const shown = SHOWN.flatMap((name) => stats.find((s) => s.name === name) ?? []);
  const lines = ([['Estadio', info.stadium], ['Árbitro', info.referee], ['TV', info.tv]] as const).filter(([, v]) => v);
  return (
    <div className="mt-4 space-y-4 text-sm">
      {goals.length > 0 && (
        <div className="grid grid-cols-2 gap-4 rounded-lg border border-line bg-card p-3">
          <Goals goals={goals.filter((g) => g.side === 'home')} />
          <div className="text-right"><Goals goals={goals.filter((g) => g.side === 'away')} /></div>
        </div>
      )}
      {shown.length > 0 && (
        <dl className="space-y-1">
          {shown.map((s) => (
            <div key={s.name} className="grid grid-cols-[3rem_1fr_3rem] items-center gap-2 border-b border-line/50 py-1">
              <dt className="order-2 text-center text-xs text-muted">{s.name}</dt>
              <dd className="order-1 font-condensed text-lg font-bold">{s.home}</dd>
              <dd className="order-3 text-right font-condensed text-lg font-bold">{s.away}</dd>
            </div>
          ))}
        </dl>
      )}
      {lines.length > 0 && (
        <ul className="space-y-1 text-xs text-muted">
          {lines.map(([label, value]) => <li key={label}><span className="text-ink-soft">{label}:</span> {value}</li>)}
        </ul>
      )}
    </div>
  );
}
