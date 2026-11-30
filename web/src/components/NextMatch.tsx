import type { Match } from '../../../src/server/db/stats.js';
import { countdown, formatDay, formatTime, teams } from '../format.js';
import { Card } from './Card.js';
import { Matchup } from './Matchup.js';

export function NextMatch({ match, now }: { match: Match; now: Date }) {
  const left = countdown(match.startsAt, now);
  return (
    <Card title="Próximo partido" aside={[match.competition, match.round].filter(Boolean).join(' · ')}>
      <Matchup teams={teams(match)}>
        <span className="font-condensed text-3xl font-bold text-muted italic">VS</span>
      </Matchup>
      <p className="my-4 rounded-lg border border-line bg-card p-3 text-center text-sm font-semibold first-letter:uppercase">
        {formatDay(match.startsAt)} · {formatTime(match.startsAt)} hs
      </p>
      <div className="mt-auto">
        {left ? (
          <div className="grid grid-cols-3 gap-3">
            {([['Días', left.days], ['Horas', left.hours], ['Minutos', left.minutes]] as const).map(([label, n]) => (
              <div key={label} className="rounded-lg border border-line bg-card p-3 text-center">
                <span className="block font-condensed text-5xl font-bold text-gold">{String(n).padStart(2, '0')}</span>
                <span className="text-xs tracking-wider text-muted uppercase">{label}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center font-condensed text-3xl font-bold text-gold">Por comenzar</p>
        )}
      </div>
    </Card>
  );
}
