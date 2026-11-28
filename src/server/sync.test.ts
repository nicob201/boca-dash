import { beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from './db/client.js';
import { getKv, setKv } from './db/queries.js';
import { kv, matches } from './db/schema.js';
import { fixtures, insertMatch } from './db/test-db.js';
import league from './promiedos/__fixtures__/league.json' with { type: 'json' };
import team from './promiedos/__fixtures__/team.json' with { type: 'json' };
import { fetchNextData, TEAM_PATH } from './promiedos/fetch.js';
import type { StandingsTable } from './promiedos/parse.js';
import { syncSnapshots } from './sync.js';

vi.mock('./db/client.js', async () => ({ db: await (await import('./db/test-db.js')).createTestDb() }));
vi.mock('./promiedos/fetch.js', async (original) => ({ ...(await original<object>()), fetchNextData: vi.fn() }));

// promiedos, faked: Boca's page, and the same league page for every league (it only has to parse).
const promiedos = (broken?: string) => vi.mocked(fetchNextData).mockImplementation(async (path) => {
  if (path === TEAM_PATH) return { data: team };
  if (broken && path.includes(broken)) throw new Error('HTTP 500');
  return { data: league };
});
const standings = async () => (await getKv<Record<string, StandingsTable[]>>('snapshot:standings'))!;
const labels = (ts: StandingsTable[]) => ts.map((t) => `${t.tournament} · ${t.name}`);

beforeEach(async () => {
  await db.delete(matches);
  await db.delete(kv);
  for (const m of [fixtures.a1, fixtures.c1, fixtures.l1]) await insertMatch(db, m);   // Liga (Apertura + Clausura) and Libertadores
});

describe('syncSnapshots', () => {
  it('labels each table with our tournament: zones by name, annual tables as Todos, a one-tournament league as that one', async () => {
    promiedos();
    expect(await syncSnapshots()).toEqual({ squadGroups: 5, tables: 8 });
    const s = await standings();
    expect(labels(s.hc)).toEqual(['Clausura · Grupo A', 'Apertura · Zona A', 'Todos · Promedios', 'Todos · Tabla Anual']);
    expect(s.bac.map((t) => t.tournament)).toEqual(['Libertadores', 'Libertadores', 'Libertadores', 'Libertadores']);
  });

  it('a league whose page fails keeps its previous tables, the others refresh, and it still throws', async () => {
    const old = { tournament: 'Libertadores', name: 'Grupo D', columns: [], rows: [] };
    await setKv('snapshot:standings', { bac: [old], hc: [] });
    promiedos('conmebol-libertadores');
    await expect(syncSnapshots()).rejects.toThrow('conmebol-libertadores: HTTP 500');
    const s = await standings();
    expect(s.bac).toEqual([old]);
    expect(s.hc).toHaveLength(4);
  });
});
