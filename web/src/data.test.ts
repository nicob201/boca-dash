import { expect, it } from 'vitest';
import { settle } from './data.js';

it('a failed poll keeps the old data; a good one clears the error', () => {
  const ok = settle<number>({ data: null, error: false }, { ok: true, data: 1 });
  const failed = settle(ok, { ok: false });
  expect(failed).toEqual({ data: 1, error: true });
  expect(settle(failed, { ok: true, data: 2 })).toEqual({ data: 2, error: false });
});
