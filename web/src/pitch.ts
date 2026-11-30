/**
 * Keeper first, then one row per formation line, taking the starters in order (same rule as the
 * bot's lineup message). Null without a formation or when it doesn't add up: show a plain list.
 */
export function pitchRows<T>(formation: string | null, starters: T[]): T[][] | null {
  const sizes = [1, ...(formation?.split('-').map(Number) ?? [])];
  if (!formation || sizes.reduce((a, b) => a + b, 0) !== starters.length) return null;
  let i = 0;
  return sizes.map((n) => starters.slice(i, (i += n)));
}
