import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import type { Dashboard, LastMatch } from '../../src/server/dashboard.js';
import type { Match } from '../../src/server/db/stats.js';
import { demoLive } from './demo.js';
import { Page } from './Page.js';

const empty: Dashboard = {
  generatedAt: '2026-12-30T00:00:00.000Z', season: null, next: null, last: null, tournaments: [],
  kpis: {}, scorers: {}, assists: {}, standings: [], matches: [], squad: [],
};

const next: Match = {
  id: 'n', startsAt: '2026-12-02T23:00:00.000Z', competition: 'Copa Argentina', tournament: 'Copa Argentina', round: 'Final',
  venue: 'home', rival: { name: 'Platense', shortName: 'Platense', color: '#FFFFFF', textColor: '#000000' },
  status: 'scheduled', score: null, penalties: null, result: null,
};

const render = (dashboard: Dashboard, now = '2026-12-30T00:00:00.000Z') =>
  renderToStaticMarkup(<Page dashboard={dashboard} live={null} now={new Date(now)} />);

it('renders an empty dashboard: header and footer, no empty sections', () => {
  const html = render(empty);
  expect(html).toContain('No es un sitio oficial');
  expect(html).toContain('https://t.me/BocaDashBot');
  for (const t of ['Próximo partido', 'Último resultado', 'Posiciones', 'Goleadores', 'Plantel']) expect(html).not.toContain(t);
});

it('counts down to the next match', () => {
  const html = render({ ...empty, next }, '2026-11-30T20:18:00.000Z');
  for (const t of ['Próximo partido', 'miércoles 2/12', '20:00', 'Platense', 'Copa Argentina · Final']) expect(html).toContain(t);
  expect(html).toMatch(/02<[^]*Días[^]*02<[^]*Horas[^]*42<[^]*Minutos/);
});

it('says "Por comenzar" once kickoff passed without a live match', () => {
  const html = render({ ...empty, next }, '2026-12-02T23:01:00.000Z');
  expect(html).toContain('Por comenzar');
});

it('last result: score, goals, only the listed stats in our order, and only the info that came', () => {
  const last: LastMatch = {
    ...next, id: 'l', status: 'finished', score: { home: 1, away: 0 }, result: 'G',
    goals: [{ side: 'home', minute: "97'", player: 'Enner Valencia' }],
    stats: [{ name: 'Faltas', home: '16', away: '10' }, { name: 'Ataques', home: '159', away: '96' }, { name: 'Posesión', home: '69%', away: '31%' }],
    info: { stadium: 'La Bombonera', referee: null, tv: null },
  };
  const html = render({ ...empty, last });
  for (const t of ['Último resultado', '1 - 0', 'Victoria', 'Enner Valencia', 'La Bombonera']) expect(html).toContain(t);
  expect(html).not.toContain('Ataques');
  expect(html).not.toContain('Árbitro');
  expect(html.indexOf('Posesión')).toBeLessThan(html.indexOf('Faltas'));
});

if (!demoLive.live) throw new Error('the demo must be a live match');
const { match } = demoLive;
const renderLive = (over: Partial<typeof match> = {}) => renderToStaticMarkup(
  <Page dashboard={{ ...empty, next, last: null }} live={{ live: true, generatedAt: '2026-01-01T20:00:00.000Z', match: { ...match, ...over } }} now={new Date('2026-01-01T20:00:00.000Z')} />,
);

it('a live match replaces the next match and the last result', () => {
  const html = renderLive();
  for (const t of ['EN VIVO', '67&#x27;', '0 - 2', 'Delantero 2', 'Formación', '4-4-2']) expect(html).toContain(t);
  expect(html).not.toContain('Próximo partido');
  expect(html).not.toContain('Último resultado');
});

it('away: the rival goes first in the scoreboard, like the score', () => {
  const board = renderLive().split('EN VIVO')[1];
  expect(board.indexOf('Equipo de Ejemplo')).toBeLessThan(board.indexOf('Boca Juniors'));
});

it('without a minute it shows the status text (half time)', () => {
  expect(renderLive({ minute: null, statusText: 'Entretiempo' })).toContain('Entretiempo');
});

it('no lineup, no pitch card; a formation that does not add up gives a plain list', () => {
  expect(renderLive({ lineup: null })).not.toContain('Formación');
  const html = renderLive({ lineup: { ...match.lineup!, formation: '4-4-3' } });
  expect(html).toContain('Formación');
  expect(html).toContain('data-lineup="list"');
});

it('live: false keeps the normal hero', () => {
  const html = renderToStaticMarkup(<Page dashboard={{ ...empty, next }} live={{ live: false }} now={new Date('2026-11-30T00:00:00.000Z')} />);
  expect(html).toContain('Próximo partido');
});

const season: Dashboard = {
  ...empty, season: 2026, tournaments: ['Apertura'],
  kpis: { Todos: { played: 58, won: 30, drawn: 15, lost: 13, goalsFor: 80, goalsAgainst: 45, cleanSheets: 24, streak: ['G', 'E', 'P'] } },
  standings: [{
    tournament: 'Todos', name: 'Promedios', columns: [{ key: 'Points', title: 'Pts' }, { key: 'GamesWon', title: '24' }],
    rows: [{ pos: 1, team: { id: 'igg', name: 'Boca Juniors', shortName: 'Boca Jrs.', color: '#003399', textColor: '#FFCC00' }, values: { Points: '190' } }],
  }],
  matches: [{ ...next, id: 'h', venue: 'away', status: 'finished', score: { home: 0, away: 3 }, result: 'G' }],
  squad: [{ name: 'Dirección', players: [{ name: 'Persona DT', number: null, age: 50, height: null }] }],
};

it('season sections: KPIs, standings by column title, empty leaders, history and squad', () => {
  const html = render(season);
  for (const t of ['Temporada 2026', 'Vallas invictas', '>58<', 'Posiciones', '>24<', '>—<', 'Todavía no hay datos en este torneo', 'Historial', '0 - 3', 'Dirección técnica', 'Persona DT', '50 años']) {
    expect(html).toContain(t);
  }
  expect(html).not.toContain('GamesWon');
  expect(html).not.toContain('null');
});

it('header links only point to sections that are there', () => {
  const html = render(season);
  for (const id of ['temporada', 'posiciones', 'historial', 'plantel']) {
    expect(html).toContain(`href="#${id}"`);
    expect(html).toContain(`id="${id}"`);
  }
  expect(render(empty)).not.toContain('href="#');
});

it('lists the top 5 scorers of the selected tournament', () => {
  const scorers = { Todos: Array.from({ length: 6 }, (_, i) => ({ name: `Goleador ${i + 1}`, goals: 10 - i })) };
  const html = render({ ...season, scorers });
  expect(html).toContain('Goleador 5');
  expect(html).not.toContain('Goleador 6');
});

it('says so when the live score could not be refreshed, only then', () => {
  const at = new Date('2026-01-01T20:00:00.000Z');
  const html = renderToStaticMarkup(<Page dashboard={empty} live={demoLive} liveStale now={at} />);
  expect(html).toContain('No pudimos actualizar');
  expect(renderLive()).not.toContain('No pudimos actualizar');
});
