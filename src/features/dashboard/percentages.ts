/**
 * Whole percentages that always add up to 100. Each value is rounded down, then the
 * missing points go to the values that lost the largest fraction.
 */
export function toPercentages(counts: number[]) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total === 0) return counts.map(() => 0);

  const exact = counts.map((count) => (count / total) * 100);
  const result = exact.map(Math.floor);
  const missing = 100 - result.reduce((sum, value) => sum + value, 0);

  exact
    .map((value, index) => ({ index, fraction: value - result[index] }))
    .sort((a, b) => b.fraction - a.fraction)
    .slice(0, missing)
    .forEach(({ index }) => (result[index] += 1));

  return result;
}
