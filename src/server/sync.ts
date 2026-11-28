import { getKv, getStoredMatch, setKv, upsertMatch } from './db/queries.js';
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

/**
 * Squad + standings of this season's tournaments → kv, for the dashboard. Standings are kept per league and
 * labelled with our tournament names; a league whose page fails keeps its previous tables, and the error
 * is thrown after the write so the tick still reports it.
 */
// ponytail: in January promiedos' league page may already show the new season while `season` (last official
// match) is still the old one, so tables and KPIs can disagree for a few weeks. Check it next January.
export async function syncSnapshots(): Promise<{ squadGroups: number; tables: number }> {
  const squad = parseSquad((await fetchNextData(TEAM_PATH)).data);
  await setKv('snapshot:squad', squad);

  const season = await getSeason();
  const previous = (await getKv<Record<string, StandingsTable[]>>('snapshot:standings')) ?? {};
  const standings: Record<string, StandingsTable[]> = {};
  const failed: string[] = [];
  for (const l of season === null ? [] : await getSeasonLeagues(season)) {   // in series
    try {
      standings[l.id] = parseStandings((await fetchNextData(leaguePath(l.urlName, l.id))).data)
        .map((t) => ({ ...t, tournament: ourTournament(t.tournament, l.tournaments) }));
    } catch (err) {
      failed.push(`${l.urlName}: ${err instanceof Error ? err.message : String(err)}`);
      if (previous[l.id]) standings[l.id] = previous[l.id];
    }
  }
  await setKv('snapshot:standings', standings);   // one write at the end: never half a set
  if (failed.length > 0) throw new Error(`standings: ${failed.join('; ')}`);
  return { squadGroups: squad.length, tables: Object.values(standings).flat().length };
}

/** The dashboard filter a table belongs to: a one-tournament league's, a zone's own name, else 'Todos' (annual tables). */
const ourTournament = (promiedosName: string, ours: string[]): string =>
  ours.length === 1 ? ours[0] : ours.includes(promiedosName) ? promiedosName : 'Todos';
