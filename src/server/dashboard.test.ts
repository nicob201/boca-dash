import { beforeEach, expect, it, vi } from 'vitest';
import { buildDashboard, buildLive } from './dashboard.js';
import { db } from './db/client.js';
import { setKv, upsertMatch } from './db/queries.js';
import { kv, matches } from './db/schema.js';
import { fixtures, insertMatch } from './db/test-db.js';
import live from './promiedos/__fixtures__/game-live.json' with { type: 'json' };
import { parseGame } from './promiedos/parse.js';

vi.mock('./db/client.js', async () => ({ db: await (await import('./db/test-db.js')).createTestDb() }));

beforeEach(async () => {
  await db.delete(matches);
  await db.delete(kv);
});

it('answers an empty database with empty sections', async () => {
  const d = await buildDashboard(new Date('2026-11-27T00:00Z'));
  expect(d).toMatchObject({ season: null, next: null, last: null, tournaments: [], kpis: {}, scorers: {}, assists: {}, standings: [], matches: [], squad: [] });
});

it('puts the pieces together', async () => {
  await insertMatch(db, fixtures.a1);
  await setKv('snapshot:squad', [{ name: 'Arqueros', players: [] }]);
  const d = await buildDashboard(new Date('2026-11-27T00:00Z'));
  expect(d.season).toBe(2026);
  expect(d.tournaments).toEqual(['Apertura']);
  expect(d.squad).toEqual([{ name: 'Arqueros', players: [] }]);
});

it('live is false without a live match, and the parsed game with one', async () => {
  expect(await buildLive(new Date())).toEqual({ live: false });
  // game-live.json is Reus–Barakaldo (status enum 2): lent to Boca by swapping the home team's id.
  const raw = { ...live, teams: [{ ...live.teams[0], id: 'igg' }, live.teams[1]] };
  await upsertMatch(parseGame(raw), raw, new Date());
  const l = await buildLive(new Date());
  expect(l.live && l.match.minute).toBeTruthy();
});
