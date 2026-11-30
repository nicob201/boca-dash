// The two read responses, split by how often they change: the dashboard a few times a day, live every tick.
import { getKv } from './db/queries.js';
import { getKpis, getLeaders, getLiveMatch, getNextAndLast, getSeason, getSeasonMatches, type Kpis, type Match } from './db/stats.js';
import {
  parseExtras, parseGame, type Goal, type MatchInfo, type MatchStat, type Starter, type SquadGroup, type StandingsTable,
} from './promiedos/parse.js';

export type LastMatch = Match & { goals: Goal[]; stats: MatchStat[]; info: MatchInfo };

export interface Dashboard {
  generatedAt: string; season: number | null; next: Match | null; last: LastMatch | null; tournaments: string[];
  kpis: Record<string, Kpis>; scorers: Record<string, { name: string; goals: number }[]>;
  assists: Record<string, { name: string; assists: number }[]>;
  standings: StandingsTable[]; matches: Match[]; squad: SquadGroup[];
}

export type LiveMatch = LastMatch & {
  minute: string | null; statusText: string;
  lineup: { formation: string | null; starters: Starter[] } | null;
};
export type Live = { live: false } | { live: true; generatedAt: string; match: LiveMatch };

// An old or odd stored game must not take the whole dashboard down: the score is already in its columns.
const goalsOf = (raw: unknown): Goal[] => {
  try {
    return parseGame(raw).goals;
  } catch (e) {
    console.error('last match: goals unavailable', e);
    return [];
  }
};

/** Everything at once; the front filters by tournament. Empty database or missing snapshots → empty sections, never an error. */
export async function buildDashboard(now: Date): Promise<Dashboard> {
  const season = await getSeason();
  const { next, last, lastRaw } = await getNextAndLast(now);
  const kpis = season === null ? {} : await getKpis(season);
  const { scorers, assists } = season === null ? { scorers: {}, assists: {} } : await getLeaders(season);
  return {
    generatedAt: now.toISOString(), season, next,
    last: last && { ...last, goals: goalsOf(lastRaw), ...parseExtras(lastRaw) },
    tournaments: Object.keys(kpis).filter((t) => t !== 'Todos'),   // already in the order they started
    kpis, scorers, assists,
    standings: Object.values((await getKv<Record<string, StandingsTable[]>>('snapshot:standings')) ?? {}).flat(),   // kept per league
    matches: season === null ? [] : await getSeasonMatches(season),
    squad: (await getKv<SquadGroup[]>('snapshot:squad')) ?? [],
  };
}

/** The live match in the dashboard's Match shape, plus what parseGame reads live: minute, status text, goals, lineup. */
export async function buildLive(now: Date): Promise<Live> {
  const live = await getLiveMatch(now);
  if (!live) return { live: false };
  const { minute, statusText, goals, lineup } = parseGame(live.raw);
  return {
    live: true, generatedAt: now.toISOString(),
    match: { ...live.match, ...parseExtras(live.raw), minute, statusText, goals, lineup: lineup && { formation: lineup.formation, starters: lineup.starters } },
  };
}
