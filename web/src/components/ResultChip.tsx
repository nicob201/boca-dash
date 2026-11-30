import type { Result } from '../../../src/server/db/stats.js';

// Letter and color: never color alone.
const RESULTS = {
  G: { label: 'Victoria', css: 'border-win/40 bg-win/15 text-win' },
  E: { label: 'Empate', css: 'border-draw/40 bg-draw/15 text-draw' },
  P: { label: 'Derrota', css: 'border-loss/40 bg-loss/15 text-loss' },
};

export function ResultChip({ result, long = false }: { result: Result; long?: boolean }) {
  const { label, css } = RESULTS[result];
  return (
    <span title={label} className={`inline-block min-w-5 rounded border ${long ? 'px-2' : 'px-1'} py-0.5 text-center text-xs font-bold ${css}`}>
      {long ? `${result} · ${label}` : result}
    </span>
  );
}
