import { getStoredMatch, setKv, upsertMatch } from './db/queries.js';
import { getSeason, getSeasonLeagues } from './db/stats.js';
import { fetchNextData, gamePath, leaguePath, TEAM_PATH } from './promiedos/fetch.js';
import { parseGame, parseSquad, parseStandings, parseTeamPage, type MatchSnapshot, type StandingsTable } from './promiedos/parse.js';

const MAX_PER_RUN = 8;

/** Downloads one game, parses it and stores it. Throws (and stores nothing) if the shape changed. */
export async function syncMatch(ref: { id: string; slug: string }, now: Date): Promise<MatchSnapshot> {
  const raw = (await fetchNextData(gamePath(ref.slug, ref.id))).initialData.game;
  const snapshot = parseGame(raw);
  await upsertMatch(snapshot, raw, now);
  return snapshot;
}

/** Boca's page → every upcoming game + every past one not stored as finished, up to 8 per run. */
export async function generalSync(now: Date): Promise<string[]> {
  const { next, last } = parseTeamPage((await fetchNextData(TEAM_PATH)).data);

  const todo = [...next];
  // `last` comes oldest first; newest first so the cap never skips the game that just ended.
  for (const ref of last.toReversed()) {
    if (todo.length >= MAX_PER_RUN) break;
    if ((await getStoredMatch(ref.id))?.status !== 'finished') todo.push(ref);
  }

  const ids: string[] = [];
  for (const ref of todo.slice(0, MAX_PER_RUN)) {   // in series, never Promise.all: be polite to promiedos
    await syncMatch(ref, now);
    ids.push(ref.id);
  }
  await setKv('sync:lastGeneral', now.toISOString());
  return ids;
}

/** Squad + standings of this season's tournaments → kv, for the dashboard. Throws on the first failure. */
export async function syncSnapshots(): Promise<{ squadGroups: number; tables: number }> {
  const squad = parseSquad((await fetchNextData(TEAM_PATH)).data);
  await setKv('snapshot:squad', squad);

  const season = await getSeason();
  const tables: StandingsTable[] = [];
  for (const l of season === null ? [] : await getSeasonLeagues(season)) {   // in series
    tables.push(...parseStandings((await fetchNextData(leaguePath(l.urlName, l.id))).data));
  }
  await setKv('snapshot:standings', tables);   // one write at the end: never half a set
  return { squadGroups: squad.length, tables: tables.length };
}
