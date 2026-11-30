import { expect, it } from 'vitest';
import { byTournament, countdown, formatDay, formatTime, shortCode, teams } from './format.js';

it('formats in Argentine time, also across the UTC day change', () => {
  expect(formatDay('2026-12-02T23:00:00.000Z')).toBe('miércoles 2/12');
  expect(formatTime('2026-12-02T23:00:00.000Z')).toBe('20:00');
  expect(formatDay('2026-11-30T01:30:00.000Z')).toBe('domingo 29/11');
});

it('counts down, and gives null from kickoff on', () => {
  const at = '2026-12-02T23:00:00.000Z';
  expect(countdown(at, new Date('2026-11-30T20:18:00.000Z'))).toEqual({ days: 2, hours: 2, minutes: 42 });
  expect(countdown(at, new Date(at))).toBeNull();
  expect(countdown(at, new Date('2026-12-03T00:00:00.000Z'))).toBeNull();
});

it('short code: first three letters, uppercase', () => {
  expect(shortCode('Gimnasia y Esgrima La Plata')).toBe('GIM');
  expect(shortCode('Ind. Rivadavia')).toBe('IND');
  expect(shortCode('Vélez')).toBe('VÉL');
});

it('puts the home team first', () => {
  const rival = { name: 'Platense', shortName: 'Platense', color: '#FFFFFF', textColor: '#000000' };
  expect(teams({ venue: 'home', rival }).map((t) => t.name)).toEqual(['Boca Juniors', 'Platense']);
  expect(teams({ venue: 'away', rival }).map((t) => t.name)).toEqual(['Platense', 'Boca Juniors']);
});

it('filters by tournament; "Todos" keeps everything, friendlies included', () => {
  const list = [{ tournament: 'Apertura' }, { tournament: 'Amistoso' }];
  expect(byTournament(list, 'Todos')).toEqual(list);
  expect(byTournament(list, 'Apertura')).toEqual([{ tournament: 'Apertura' }]);
});
