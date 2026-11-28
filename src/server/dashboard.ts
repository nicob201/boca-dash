// The two read responses, split by how often they change: the dashboard a few times a day, live every tick.
import { getKv, getLiveMatch } from './db/queries.js';
import { getKpis, getLeaders, getNextAndLast, getSeason, getSeasonMatches, type Kpis, type Match } from './db/stats.js';
import { parseGame, type MatchSnapshot, type SquadGroup, type StandingsTable } from './promiedos/parse.js';

export interface Dashboard {
  generatedAt: string; season: number | null; next: Match | null; last: Match | null; tournaments: string[];
  kpis: Record<string, Kpis>; scorers: Record<string, { name: string; goals: number }[]>;
  assists: Record<string, { name: string; assists: number }[]>;
  standings: StandingsTable[]; matches: Match[]; squad: SquadGroup[];
}

export type Live = { live: false } | { live: true; generatedAt: string; match: MatchSnapshot };

/** Everything at once; the front filters by tournament. Empty database or missing snapshots → empty sections, never an error. */
export async function buildDashboard(now: Date): Promise<Dashboard> {
  const season = await getSeason();
  const { next, last } = await getNextAndLast(now);
  const kpis = season === null ? {} : await getKpis(season);
  const { scorers, assists } = season === null ? { scorers: {}, assists: {} } : await getLeaders(season);
  return {
    generatedAt: now.toISOString(), season, next, last,
    tournaments: Object.keys(kpis).filter((t) => t !== 'Todos'),   // already in the order they started
    kpis, scorers, assists,
    standings: (await getKv<StandingsTable[]>('snapshot:standings')) ?? [],
    matches: season === null ? [] : await getSeasonMatches(season),
    squad: (await getKv<SquadGroup[]>('snapshot:squad')) ?? [],
  };
}

/** The live match as parseGame sees it: teams with colors, score, minute, status text, goals, lineups. */
export async function buildLive(now: Date): Promise<Live> {
  const m = await getLiveMatch(now);
  return m ? { live: true, generatedAt: now.toISOString(), match: parseGame(m.raw) } : { live: false };
}
