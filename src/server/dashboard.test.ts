import { beforeEach, expect, it, vi } from 'vitest';
import { buildDashboard, buildLive } from './dashboard.js';
import { db } from './db/client.js';
import { setKv, upsertMatch } from './db/queries.js';
import { kv, matches } from './db/schema.js';
import { fixtures, insertMatch } from './db/test-db.js';
import finished from './promiedos/__fixtures__/game-finished.json' with { type: 'json' };
import live from './promiedos/__fixtures__/game-live.json' with { type: 'json' };
import { parseGame } from './promiedos/parse.js';

vi.mock('./db/client.js', async () => ({ db: await (await import('./db/test-db.js')).createTestDb() }));

beforeEach(async () => {
  await db.delete(matches);
  await db.delete(kv);
});

it('answers an empty database with empty sections', async () => {
  const d = await buildDashboard(new Date('2026-11-27T00:00Z'));
  // toEqual on the whole object: toMatchObject({ kpis: {} }) would accept any kpis.
  expect(d).toEqual({
    generatedAt: '2026-11-27T00:00:00.000Z', season: null, next: null, last: null, tournaments: [],
    kpis: {}, scorers: {}, assists: {}, standings: [], matches: [], squad: [],
  });
});

it('puts the pieces together', async () => {
  await insertMatch(db, fixtures.a1);
  await setKv('snapshot:squad', [{ name: 'Arqueros', players: [] }]);
  const table = (name: string) => ({ tournament: 'Todos', name, columns: [], rows: [] });
  await setKv('snapshot:standings', { hc: [table('Tabla Anual')], bac: [table('Grupo D')] });   // kept per league
  const d = await buildDashboard(new Date('2026-11-27T00:00Z'));
  expect(d.season).toBe(2026);
  expect(d.tournaments).toEqual(['Apertura']);
  expect(d.squad).toEqual([{ name: 'Arqueros', players: [] }]);
  expect(d.standings).toEqual([table('Tabla Anual'), table('Grupo D')]);
});

it('last carries goals, stats and info from its raw', async () => {
  const raw = { ...finished, teams: [finished.teams[0], { ...finished.teams[1], id: 'igg' }] };
  await upsertMatch(parseGame(raw), raw, new Date());
  const { last } = await buildDashboard(new Date('2026-11-27T00:00Z'));
  expect(last?.goals).toHaveLength(3);
  expect(last?.stats).toContainEqual({ name: 'Posesión', home: '35%', away: '65%' });
  expect(last?.info.referee).toBe('Nazareno Arasa');
});

it('a last match whose raw cannot be parsed still answers, with empty extras', async () => {
  await insertMatch(db, fixtures.a1);   // minimal raw
  const { last } = await buildDashboard(new Date('2026-11-27T00:00Z'));
  expect(last).toMatchObject({ goals: [], stats: [], info: { stadium: null, referee: null, tv: null } });
});

// game-live.json is Reus–Barakaldo (status enum 2): lent to Boca by swapping the home team's id.
const liveRaw = { ...live, teams: [{ ...live.teams[0], id: 'igg' }, live.teams[1]] };
const kickoff = parseGame(liveRaw).startsAt.getTime();
const HOUR = 3_600_000;

it('live is false without a live match, and the parsed game with one', async () => {
  expect(await buildLive(new Date(kickoff + HOUR))).toEqual({ live: false });
  await upsertMatch(parseGame(liveRaw), liveRaw, new Date());
  const l = await buildLive(new Date(kickoff + HOUR));
  if (!l.live) throw new Error('expected a live match');
  // The dashboard's Match shape plus the live fields: one shape for the front's match card.
  expect(l.match).toMatchObject({ venue: 'home', status: 'live', rival: { name: parseGame(liveRaw).away.name } });
  expect(l.match.minute).toBeTruthy();
  expect(l.match.stats).toContainEqual({ name: 'Posesión', home: '41%', away: '59%' });
  expect(l.match.info.referee).toBe('Jorge Tárraga');
  expect(l.match.lineup).toEqual(expect.objectContaining({ starters: expect.any(Array) }));
  expect(l.match).not.toHaveProperty('ourSide');
  expect(l.match).not.toHaveProperty('home');
});

it('a match still marked live 4 hours after kickoff is not live (the tick stopped asking)', async () => {
  await upsertMatch(parseGame(liveRaw), liveRaw, new Date());
  expect(await buildLive(new Date(kickoff + 4 * HOUR + 60_000))).toEqual({ live: false });
});
