import type { Match } from '../../src/server/db/stats.js';

// Always Argentine time, whatever the visitor's timezone.
const timeZone = 'America/Argentina/Buenos_Aires';
const day = new Intl.DateTimeFormat('es-AR', { timeZone, weekday: 'long', day: 'numeric', month: 'numeric' });
const time = new Intl.DateTimeFormat('es-AR', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

/** "miércoles 2/12". Built from parts: the separators of the full format vary between engines. */
export function formatDay(iso: string): string {
  const p = Object.fromEntries(day.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.weekday} ${Number(p.day)}/${Number(p.month)}`;
}

export const formatTime = (iso: string): string => time.format(new Date(iso));

export function countdown(startsAt: string, now: Date): { days: number; hours: number; minutes: number } | null {
  const ms = new Date(startsAt).getTime() - now.getTime();
  if (ms <= 0) return null;
  const minutes = Math.floor(ms / 60_000);
  return { days: Math.floor(minutes / 1440), hours: Math.floor(minutes / 60) % 24, minutes: minutes % 60 };
}

/** For the rival's badge: the API has no team acronym. */
export const shortCode = (name: string): string => name.replace(/[^\p{L}]/gu, '').slice(0, 3).toUpperCase();

export type TeamView = { boca: true; name: 'Boca Juniors' } | ({ boca: false } & Match['rival']);

/** Home first, like every score in the API: names, score, goals and stats never need swapping. */
export function teams(m: Pick<Match, 'venue' | 'rival'>): [TeamView, TeamView] {
  const boca: TeamView = { boca: true, name: 'Boca Juniors' };
  const rival: TeamView = { boca: false, ...m.rival };
  return m.venue === 'home' ? [boca, rival] : [rival, boca];
}

export const byTournament = <T extends { tournament: string }>(list: T[], selected: string): T[] =>
  selected === 'Todos' ? list : list.filter((x) => x.tournament === selected);
