import { SeededRandom } from "./generation/SeededRandom";

/**
 * WorldSeed
 * ----------
 * Wraps the root world seed and derives sub-seeds for each generation
 * subsystem (terrain, roads, buildings, vegetation, props...) so changing
 * one subsystem's algorithm doesn't accidentally perturb another's output
 * for the same coordinates. Every generator should derive its RNG from here
 * rather than using the raw world seed directly.
 */
export class WorldSeed {
  constructor(readonly root: number) {}

  forChunk(chunkX: number, chunkZ: number, salt = 0): SeededRandom {
    return new SeededRandom(SeededRandom.deriveSeed(this.root, chunkX, chunkZ, salt));
  }

  forSystem(systemSalt: number): number {
    return SeededRandom.deriveSeed(this.root, systemSalt);
  }
}

/** Stable salts per subsystem so forSystem() calls don't collide. */
export const WorldSeedSalt = {
  Terrain: 1,
  Biome: 2,
  Roads: 3,
  Buildings: 4,
  Vegetation: 5,
  Props: 6,
  Landmarks: 7,
  Settlements: 8,
  Resources: 9,
  NPCs: 10
} as const;
