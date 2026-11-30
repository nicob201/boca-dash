import type { Starter } from '../../../src/server/promiedos/parse.js';
import { pitchRows } from '../pitch.js';
import { Card } from './Card.js';

const Player = ({ player }: { player: Starter }) => (
  <li className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center">
    <span className="flex size-9 items-center justify-center rounded-full border border-gold bg-blue font-condensed font-bold text-gold">
      {player.number}
    </span>
    <span className="text-[11px] leading-tight font-semibold break-words text-white">{player.shortName}</span>
  </li>
);

/** Boca's starters on the pitch, keeper at the bottom; a plain list when the formation doesn't add up. */
export function Pitch({ formation, starters }: { formation: string | null; starters: Starter[] }) {
  const rows = pitchRows(formation, starters);
  return (
    <Card title="Formación de Boca" aside={formation}>
      {rows ? (
        // Keeper first in the HTML (reading order), drawn bottom-up.
        <div data-lineup="pitch" className="flex min-h-96 flex-col-reverse justify-between gap-4 rounded-xl border-2 border-white/15 bg-[#0c2418] px-1 py-4">
          {rows.map((row, i) => (
            <ul key={i} className="flex justify-around gap-1">
              {row.map((p) => <Player key={p.number} player={p} />)}
            </ul>
          ))}
        </div>
      ) : (
        <ul data-lineup="list" className="space-y-1 text-sm">
          {starters.map((p) => <li key={p.number}><span className="inline-block w-8 text-gold">{p.number}</span>{p.shortName}</li>)}
        </ul>
      )}
    </Card>
  );
}
