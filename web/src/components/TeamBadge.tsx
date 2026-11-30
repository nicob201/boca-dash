import { shortCode, type TeamView } from '../format.js';

const SIZES = { sm: 'size-8 text-xs', lg: 'size-16 text-xl' };

/** Boca has its crest; rivals get a circle in their colors. Decorative: the name always goes next to it. */
export function TeamBadge({ team, size = 'lg' }: { team: TeamView; size?: keyof typeof SIZES }) {
  if (team.boca) return <img src="/boca.svg" alt="" className={`${SIZES[size]} shrink-0 object-contain`} />;
  return (
    <span
      aria-hidden="true"
      // The grey ring keeps white and near-black badges visible on the dark card.
      className={`${SIZES[size]} flex shrink-0 items-center justify-center rounded-full border-2 border-muted font-condensed font-extrabold`}
      style={{ backgroundColor: team.color, color: team.textColor }}
    >
      {shortCode(team.name)}
    </span>
  );
}
