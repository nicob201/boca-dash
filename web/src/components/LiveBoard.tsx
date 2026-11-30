import type { LiveMatch } from '../../../src/server/dashboard.js';
import { teams } from '../format.js';
import { Card } from './Card.js';
import { MatchExtras } from './MatchExtras.js';
import { Matchup } from './Matchup.js';

export function LiveBoard({ match, stale }: { match: LiveMatch; stale: boolean }) {
  const { score, penalties } = match;
  return (
    <Card
      title={
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-2 rounded-full border border-loss/40 bg-loss/20 px-3 py-0.5 text-base text-loss">
            <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-loss motion-reduce:animate-none" />
            EN VIVO
          </span>
          <span className="rounded bg-gold px-2 text-page">{match.minute ?? match.statusText}</span>
        </span>
      }
      aside={[match.competition, match.round].filter(Boolean).join(' · ')}
    >
      {stale && (
        <p role="status" className="mb-4 rounded-lg border border-gold/50 bg-gold/10 p-2 text-center text-sm text-gold">
          No pudimos actualizar, reintentando. El marcador puede estar atrasado.
        </p>
      )}
      <Matchup teams={teams(match)}>
        <span className="font-condensed text-6xl font-extrabold whitespace-nowrap text-gold">
          {score ? `${score.home} - ${score.away}` : '–'}
        </span>
        {penalties && <span className="text-xs text-muted">Penales: {penalties.home} - {penalties.away}</span>}
      </Matchup>
      <MatchExtras goals={match.goals} stats={match.stats} info={match.info} />
    </Card>
  );
}
