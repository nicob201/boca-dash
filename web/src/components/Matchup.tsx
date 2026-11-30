import type { ReactNode } from 'react';
import type { TeamView } from '../format.js';
import { TeamBadge } from './TeamBadge.js';

const Team = ({ team, caption }: { team: TeamView; caption: string }) => (
  <div className="flex min-w-0 flex-col items-center gap-2 text-center">
    <TeamBadge team={team} />
    <span className="font-condensed text-xl font-bold leading-tight break-words">{team.name}</span>
    <span className={`text-xs ${team.boca ? 'text-gold' : 'text-muted'}`}>{caption}</span>
  </div>
);

/** Home on the left, away on the right, and whatever goes between them. */
export function Matchup({ teams: [home, away], children }: { teams: [TeamView, TeamView]; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
      <Team team={home} caption="Local" />
      <div className="flex flex-col items-center gap-1">{children}</div>
      <Team team={away} caption="Visitante" />
    </div>
  );
}
