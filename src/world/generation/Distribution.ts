import { SeededRandom } from "./SeededRandom";

/**
 * Distribution
 * -------------
 * Weighted-random selection helper. BiomeDefinition uses this to pick, e.g.,
 * "which building type" or "which vegetation prop" according to
 * data-driven probability weights instead of hard-coded odds.
 */
export interface WeightedEntry<T> {
  value: T;
  weight: number;
}

export function pickWeighted<T>(rng: SeededRandom, entries: readonly WeightedEntry<T>[]): T {
  const total = entries.reduce((sum, e) => sum + e.weight, 0);
  if (total <= 0) throw new Error("pickWeighted: total weight must be > 0");

  let roll = rng.range(0, total);
  for (const entry of entries) {
    roll -= entry.weight;
    if (roll <= 0) return entry.value;
  }
  return entries[entries.length - 1].value;
}
