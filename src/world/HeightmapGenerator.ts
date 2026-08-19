import { Noise2D } from "./generation/Noise";
import { lerp } from "./generation/GenerationUtils";
import type { BiomeManager } from "./BiomeManager";

/**
 * HeightmapGenerator
 * --------------------
 * Produces world-space elevation for any (x, z) coordinate by blending
 * biome-specific noise parameters (base height, variation, roughness,
 * ridgedness) from BiomeManager. This is the ONLY place terrain height is
 * computed — TerrainChunk just samples this at its vertex grid, keeping
 * biome logic out of the mesh-building code per the architecture
 * requirement.
 */
export class HeightmapGenerator {
  private largeScale: Noise2D;
  private detailScale: Noise2D;

  constructor(private readonly worldSeed: number, private readonly biomeManager: BiomeManager) {
    this.largeScale = new Noise2D(worldSeed + 1);
    this.detailScale = new Noise2D(worldSeed + 2);
  }

  getHeightAt(worldX: number, worldZ: number): number {
    const { from, to, t } = this.biomeManager.getBlendedBiomesAt(worldX, worldZ);

    const baseHeight = lerp(from.terrain.baseHeight, to.terrain.baseHeight, t);
    const variation = lerp(from.terrain.heightVariation, to.terrain.heightVariation, t);
    const roughness = lerp(from.terrain.roughness, to.terrain.roughness, t);
    const ridgedness = lerp(from.terrain.ridgedness, to.terrain.ridgedness, t);

    const freq = 0.006 * roughness;

    const smooth = this.largeScale.fbm(worldX * freq, worldZ * freq, 4);
    const ridged = this.largeScale.ridged(worldX * freq * 1.6, worldZ * freq * 1.6, 4);
    const detail = this.detailScale.fbm(worldX * freq * 6, worldZ * freq * 6, 2) * 0.15;

    const shapeFactor = lerp(smooth * 0.5 + 0.5, ridged, ridgedness);

    return baseHeight + shapeFactor * variation + detail * variation;
  }

  /** Approximate surface normal via central-difference sampling. Used for road/building placement. */
  getNormalAt(worldX: number, worldZ: number, epsilon = 1): { x: number; y: number; z: number } {
    const hL = this.getHeightAt(worldX - epsilon, worldZ);
    const hR = this.getHeightAt(worldX + epsilon, worldZ);
    const hD = this.getHeightAt(worldX, worldZ - epsilon);
    const hU = this.getHeightAt(worldX, worldZ + epsilon);

    const dx = { x: 2 * epsilon, y: hR - hL, z: 0 };
    const dz = { x: 0, y: hU - hD, z: 2 * epsilon };

    // cross(dz, dx) normalized
    const nx = dz.y * dx.z - dz.z * dx.y;
    const ny = dz.z * dx.x - dz.x * dx.z;
    const nz = dz.x * dx.y - dz.y * dx.x;
    const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    return { x: nx / len, y: ny / len, z: nz / len };
  }
}
