import { describe, expect, it } from 'vitest';
import finished from './__fixtures__/game-finished.json' with { type: 'json' };
import penalties from './__fixtures__/game-penalties.json' with { type: 'json' };
import extraTime from './__fixtures__/game-extra-time.json' with { type: 'json' };
import live from './__fixtures__/game-live.json' with { type: 'json' };
import team from './__fixtures__/team.json' with { type: 'json' };
import league from './__fixtures__/league.json' with { type: 'json' };
import { parseExtras, parseGame, parseSquad, parseStandings, parseTeamPage } from './parse.js';

describe('parseGame', () => {
  it('finished match: Central Córdoba 1-2 Boca', () => {
    const m = parseGame(finished);
    expect(m).toMatchObject({
      id: 'egdbgje', slug: 'central-cordoba-sde-vs-boca-juniors',
      competition: 'Liga Profesional Argentina', round: 'Apertura, Fecha 9',
      ourSide: 'away', status: 'finished', minute: null,
      score: { home: 1, away: 2 }, penalties: null,
    });
    expect(m.away.shortName).toBe('Boca Jrs.');
    expect(m.startsAt.toISOString()).toBe('2026-05-02T19:15:00.000Z');
    expect(m.lineup).toMatchObject({ confirmed: true, formation: '4-2-3-1' });
    expect(m.lineup?.starters).toHaveLength(11);
    expect(m.lineup?.starters[0]).toMatchObject({ number: 12, shortName: 'Leandro Brey' });
    expect(m.goals).toEqual([
      { side: 'away', minute: "43'", player: 'Alan Velasco' },
      { side: 'away', minute: "45'", player: 'Milton Giménez' },
      { side: 'home', minute: "56'", player: 'Michael Santos' },
    ]);
  });

  it('shootout kicks are not goals; the shootout score comes apart', () => {
    expect(parseGame(penalties)).toMatchObject({
      status: 'finished', score: { home: 0, away: 0 }, penalties: { home: 3, away: 4 }, goals: [],
    });
  });

  it('extra time: enum 3 is finished even if the name says "En Tiempo Extra"; penalty goals count', () => {
    const m = parseGame(extraTime);
    expect(m).toMatchObject({ status: 'finished', statusText: 'En Tiempo Extra', ourSide: 'home', score: { home: 2, away: 3 } });
    expect(m.goals.map((g) => `${g.side} ${g.minute} ${g.player}`)).toEqual([
      "away 5' Leonardo Gil", "home 87' Milton Giménez", "away 94' Oscar Romero",
      "away 103' Oscar Romero", "home 116' Angel Romero",
    ]);
  });

  it('live match of any team (captured in extra time, Copa del Rey)', () => {
    const m = parseGame(live, live.teams[0].id);
    expect(m).toMatchObject({ status: 'live', statusText: 'Suplementario', minute: "98'", score: { home: 1, away: 1 } });
    expect(m.goals).toEqual([
      { side: 'home', minute: "65'", player: 'A. Camara' },
      { side: 'away', minute: "73'", player: 'Urko Collado' },
    ]);
  });

  it('unknown status enum maps to other', () => {
    expect(parseGame({ ...finished, status: { ...finished.status, enum: 7 } }).status).toBe('other');
  });

  it('rejects a payload without status', () => {
    const { status: _status, ...broken } = finished;
    expect(() => parseGame(broken)).toThrow();
  });

  it('rejects a live or finished match without scores, so a renamed field never reads as 0-0', () => {
    const { scores: _scores, ...noScores } = finished;
    expect(() => parseGame(noScores)).toThrow(/without scores/);
    expect(() => parseGame({ ...noScores, status: { ...finished.status, enum: 2 } })).toThrow(/without scores/);
  });

  it('a scheduled match without scores is still fine', () => {
    const { scores: _scores, ...noScores } = finished;
    expect(parseGame({ ...noScores, status: { ...finished.status, enum: 1 } }).score).toBeNull();
  });

  it('rejects a match the followed team does not play', () => {
    expect(() => parseGame(finished, 'zzz')).toThrow();
  });
});

describe('parseTeamPage', () => {
  it('returns finished last games and upcoming next games, in order', () => {
    const t = parseTeamPage(team);
    expect(t.last.length).toBeGreaterThan(0);
    expect(t.next.length).toBeGreaterThan(0);
    expect(t.last.every((g) => g.status === 'finished')).toBe(true);
    expect(t.next.every((g) => g.id !== '' && g.slug !== '')).toBe(true);
    expect(t.next[0].startsAt.getTime()).toBeGreaterThan(t.last[t.last.length - 1].startsAt.getTime());
  });
});

describe('parseSquad', () => {
  it('keeps promiedos groups and reads each player', () => {
    const groups = parseSquad(team);
    expect(groups.map((g) => g.name)).toEqual(['Dirección', 'Arqueros', 'Defensores', 'Mediocampistas', 'Delanteros']);
    expect(groups[1].players[0]).toEqual({ name: 'Agustín Marchesín', number: null, age: 38, height: '1.88' });
  });
});

describe('parseStandings', () => {
  it('keeps only the tables where Boca plays, with clean names', () => {
    const tables = parseStandings(league);
    expect(tables.map((t) => `${t.tournament} · ${t.name}`)).toEqual([
      'Clausura · Grupo A', 'Apertura · Zona A', 'Liga Profesional Argentina · Promedios', 'Liga Profesional Argentina · Tabla Anual',
    ]);
    for (const t of tables) expect(t.rows.some((r) => r.team.id === 'igg')).toBe(true);
    expect(tables[0].columns[0]).toEqual({ key: 'Points', title: 'PTS' });
    expect(tables[0].rows[0].values.GamePlayed).toMatch(/^\d+$/);
  });
  it('returns nothing for a knockout cup', () => {
    expect(parseStandings({ league: { name: 'Copa Argentina' } })).toEqual([]);
  });
  it('throws when the shape changed', () => {
    expect(() => parseStandings({ league: { name: 'X' }, tables_groups: [{ name: 'A', tables: [{}] }] })).toThrow();
  });
});

describe('parseExtras', () => {
  const empty = { stats: [], info: { stadium: null, referee: null, tv: null } };

  it('reads stats as [home, away] and the match info', () => {
    const x = parseExtras(finished);
    expect(x.stats).toContainEqual({ name: 'Posesión', home: '35%', away: '65%' });
    expect(x.info).toEqual({ stadium: 'Estadio Alfredo Terrera', referee: 'Nazareno Arasa', tv: 'TNT Sports Premium, HBO MAX (Suscripción Pack fútbol)' });
  });

  it('gives empty extras when the fields are missing or changed shape, never throws', () => {
    expect(parseExtras({})).toEqual(empty);
    expect(parseExtras(null)).toEqual(empty);
    expect(parseExtras({ statistics: 'x', game_info: [{ nombre: 'Estadio' }] })).toEqual(empty);
  });

  it('a broken statistics field does not drop the info, nor break parseGame', () => {
    const raw = { ...finished, statistics: 42 };
    expect(parseExtras(raw).info.referee).toBe('Nazareno Arasa');
    expect(() => parseGame(raw)).not.toThrow();
  });
});
