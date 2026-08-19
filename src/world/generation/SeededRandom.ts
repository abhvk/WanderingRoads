/**
 * SeededRandom
 * -------------
 * Deterministic PRNG (mulberry32). Given the same seed, produces the same
 * sequence forever — required so `worldSeed + chunkX + chunkZ` always
 * regenerates identical terrain/roads/buildings/props.
 *
 * Do NOT use Math.random() anywhere in world generation code — always route
 * through an instance of this class seeded from world + chunk coordinates.
 */
export class SeededRandom {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  /** Returns a float in [0, 1). */
  next(): number {
    this.state |= 0;
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Returns a float in [min, max). */
  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  /** Returns an integer in [min, max]. */
  intRange(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1));
  }

  /** Returns true with the given probability (0..1). */
  chance(probability: number): boolean {
    return this.next() < probability;
  }

  /** Picks a random element from an array. */
  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.next() * items.length)];
  }

  /** Combines a base world seed with integer chunk/object coordinates into a new deterministic seed. */
  static deriveSeed(worldSeed: number, ...coords: number[]): number {
    let h = worldSeed >>> 0;
    for (const c of coords) {
      h = Math.imul(h ^ (c | 0), 2654435761) >>> 0;
    }
    return h >>> 0;
  }
}
