import { Noise2D } from "./generation/Noise";
import type { BiomeDefinition, BiomeId } from "./BiomeDefinition";
import { BIOME_DEFINITIONS } from "@/data/BiomeData";

/**
 * BiomeManager
 * -------------
 * Determines which biome(s) apply at a given world-space point using a
 * dedicated low-frequency noise field ("biome map"), independent from the
 * terrain height noise. Also exposes blended lookups for smooth transitions
 * at biome boundaries (see BiomeTransition.ts for the terrain-blend math
 * that consumes this).
 */
export class BiomeManager {
  private biomeNoise: Noise2D;
  private readonly biomeOrder: BiomeId[] = ["desert", "canyon", "forest", "salt_flats", "mountains", "abandoned_city", "settlement"];
  private readonly biomeScale = 1 / 900; // large-scale regions

  constructor(worldSeed: number) {
    this.biomeNoise = new Noise2D(worldSeed + 9001);
  }

  getDefinition(id: BiomeId): BiomeDefinition {
    return BIOME_DEFINITIONS[id];
  }

  /** Resolves the dominant biome at a world position. */
  getBiomeAt(worldX: number, worldZ: number): BiomeDefinition {
    const id = this.resolveBiomeId(worldX, worldZ);
    return BIOME_DEFINITIONS[id];
  }

  /**
   * Returns up to two neighboring biomes with a blend factor, for smooth
   * transitions at boundaries. `t` is 0 (fully `from`) to 1 (fully `to`).
   */
  getBlendedBiomesAt(worldX: number, worldZ: number): { from: BiomeDefinition; to: BiomeDefinition; t: number } {
    const n = this.biomeNoise.fbm(worldX * this.biomeScale, worldZ * this.biomeScale, 3);
    const cellCount = this.biomeOrder.length;
    const scaled = ((n + 1) / 2) * cellCount;
    const indexA = Math.floor(scaled) % cellCount;
    const indexB = (indexA + 1) % cellCount;
    const t = scaled - Math.floor(scaled);

    return {
      from: BIOME_DEFINITIONS[this.biomeOrder[indexA]],
      to: BIOME_DEFINITIONS[this.biomeOrder[indexB]],
      t
    };
  }

  private resolveBiomeId(worldX: number, worldZ: number): BiomeId {
    const n = this.biomeNoise.fbm(worldX * this.biomeScale, worldZ * this.biomeScale, 3);
    const index = Math.floor(((n + 1) / 2) * this.biomeOrder.length) % this.biomeOrder.length;
    return this.biomeOrder[index];
  }
}
