import type { Live } from '../../src/server/dashboard.js';

// Development only (App loads it with ?demo=live): a made-up match to work on the live view without
// waiting for one. Typed by the API contract, so it can't drift from the real response. Boca away on purpose.
const NAMES = ['Arquero', 'Lateral D.', 'Central 1', 'Central 2', 'Lateral I.', 'Volante 1', 'Volante 2', 'Volante 3', 'Volante 4', 'Delantero 1', 'Delantero 2'];

export const demoLive: Live = {
  live: true,
  generatedAt: '2026-01-01T20:00:00.000Z',
  match: {
    id: 'demo', startsAt: '2026-01-01T19:00:00.000Z', competition: 'Partido de ejemplo', tournament: 'Amistoso', round: null,
    venue: 'away', rival: { name: 'Equipo de Ejemplo', shortName: 'Ejemplo', color: '#C8102E', textColor: '#FFFFFF' },
    status: 'live', statusText: 'Segundo tiempo', minute: "67'", score: { home: 0, away: 2 }, penalties: null, result: null,
    goals: [
      { side: 'away', minute: "28'", player: 'Delantero 1' },
      { side: 'away', minute: "59'", player: 'Delantero 2' },
    ],
    stats: [
      { name: 'Posesión', home: '46%', away: '54%' },
      { name: 'Total Remates', home: '8', away: '11' },
      { name: 'Remates al arco', home: '4', away: '6' },
    ],
    info: { stadium: 'Estadio de Ejemplo', referee: 'Árbitro de Ejemplo', tv: null },
    lineup: {
      formation: '4-4-2',
      starters: NAMES.map((name, i) => ({ number: i + 1, name, shortName: name, position: '' })),
    },
  },
};
