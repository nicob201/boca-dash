import { expect, it } from 'vitest';
import { pitchRows } from './pitch.js';

const eleven = Array.from({ length: 11 }, (_, i) => i + 1);

it('keeper first, then one row per formation line', () => {
  expect(pitchRows('4-4-2', eleven)).toEqual([[1], [2, 3, 4, 5], [6, 7, 8, 9], [10, 11]]);
});

it('null when there is no formation or it does not add up', () => {
  expect(pitchRows(null, eleven)).toBeNull();
  expect(pitchRows('4-4-3', eleven)).toBeNull();
  expect(pitchRows('4-4-2', [])).toBeNull();
});
