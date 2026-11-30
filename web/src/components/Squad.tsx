import type { SquadGroup } from '../../../src/server/promiedos/parse.js';

const detail = (p: SquadGroup['players'][number]): string =>
  [p.age != null && `${p.age} años`, p.height && `${p.height} m`].filter(Boolean).join(' · ');

export function Squad({ groups }: { groups: SquadGroup[] }) {
  return (
    <div className="space-y-5">
      {groups.map((group) => (
        <div key={group.name}>
          <h3 className="mb-2 font-condensed text-lg font-bold text-gold">
            {group.name === 'Dirección' ? 'Dirección técnica' : group.name}
          </h3>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {group.players.map((p) => (
              <li key={p.name} className="flex items-center gap-3 rounded-lg border border-line bg-card-low p-3">
                <span className="w-7 text-center font-condensed text-xl font-bold text-muted">{p.number}</span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{p.name}</p>
                  <p className="text-xs text-muted">{detail(p)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
