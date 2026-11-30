import type { LastMatch } from '../../../src/server/dashboard.js';
import { formatDay, teams } from '../format.js';
import { Card } from './Card.js';
import { MatchExtras } from './MatchExtras.js';
import { Matchup } from './Matchup.js';
import { ResultChip } from './ResultChip.js';

export function LastResult({ match }: { match: LastMatch }) {
  const { score, penalties, result } = match;
  return (
    <Card title="Último resultado" aside={[match.competition, match.round, formatDay(match.startsAt)].filter(Boolean).join(' · ')}>
      <Matchup teams={teams(match)}>
        <span className="font-condensed text-5xl font-extrabold whitespace-nowrap">
          {score ? `${score.home} - ${score.away}` : '–'}
        </span>
        {penalties && <span className="text-xs text-muted">Penales: {penalties.home} - {penalties.away}</span>}
        {result && <ResultChip result={result} long />}
      </Matchup>
      <MatchExtras goals={match.goals} stats={match.stats} info={match.info} />
    </Card>
  );
}
