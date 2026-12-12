/** Parses a non-negative integer string, throwing if it isn't one. */
export function parseNumber(input: string, errorMessage: string): number {
  if (!/^\d+$/.test(input)) throw new TypeError(errorMessage);
  const n = Number(input);
  if (n > Number.MAX_SAFE_INTEGER) throw new TypeError(errorMessage);
  return n;
}
