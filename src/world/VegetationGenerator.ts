import * as THREE from "three";
import { sampleDartThrowing } from "./generation/PoissonSampling";
import { SeededRandom } from "./generation/SeededRandom";
import type { HeightmapGenerator } from "./HeightmapGenerator";
import type { BiomeManager } from "./BiomeManager";
import type { InstancingManager } from "@rendering/InstancingManager";
import { MaterialFactory } from "@rendering/MaterialFactory";

/**
 * VegetationGenerator
 * ---------------------
 * Scatters simple placeholder vegetation (cones for trees, small spheres for
 * shrubs) per chunk using Poisson-disc sampling and biome density/spacing
 * values from BiomeDefinition. Instances are batched via InstancingManager
 * to keep draw calls flat regardless of world size.
 *
 * Swap `createPlaceholderGeometry()` for real GLB prop models later — the
 * sampling/placement logic doesn't need to change.
 */
export class VegetationGenerator {
  constructor(private readonly heightmap: HeightmapGenerator, private readonly biomeManager: BiomeManager, private readonly instancing: InstancingManager) {}

  private geometryCache = new Map<string, THREE.BufferGeometry>();

  private getPlaceholderGeometry(type: string): THREE.BufferGeometry {
    if (this.geometryCache.has(type)) return this.geometryCache.get(type)!;

    let geometry: THREE.BufferGeometry;
    switch (type) {
      case "pine_tree":
        geometry = new THREE.ConeGeometry(1.2, 4, 6);
        geometry.translate(0, 2, 0);
        break;
      case "cactus":
        geometry = new THREE.CylinderGeometry(0.4, 0.5, 2.5, 6);
        geometry.translate(0, 1.25, 0);
        break;
      default:
        geometry = new THREE.IcosahedronGeometry(0.8, 0);
        geometry.translate(0, 0.6, 0);
    }
    this.geometryCache.set(type, geometry);
    return geometry;
  }

  /** Populates instanced vegetation buckets for one chunk. Returns bucket keys touched (for unload bookkeeping). */
  generateForChunk(chunkX: number, chunkZ: number, chunkSize: number, worldSeed: number): string[] {
    const originX = chunkX * chunkSize;
    const originZ = chunkZ * chunkSize;
    const centerBiome = this.biomeManager.getBiomeAt(originX + chunkSize / 2, originZ + chunkSize / 2);

    if (centerBiome.vegetation.types.length === 0 || centerBiome.vegetation.density <= 0) return [];

    const rng = new SeededRandom(SeededRandom.deriveSeed(worldSeed, chunkX, chunkZ, 5));
    const maxPoints = Math.round((centerBiome.vegetation.density / 100) * chunkSize * chunkSize * 0.01);
    const points = sampleDartThrowing(rng, chunkSize, chunkSize, centerBiome.vegetation.minSpacing, 20, Math.max(4, maxPoints));

    const touchedKeys = new Set<string>();
    const matrix = new THREE.Matrix4();

    for (const p of points) {
      const worldX = originX + p.x;
      const worldZ = originZ + p.z;
      const type = rng.pick(centerBiome.vegetation.types);
      const height = this.heightmap.getHeightAt(worldX, worldZ);

      const bucketKey = `vegetation:${type}`;
      touchedKeys.add(bucketKey);

      if (!this.instancing.hasBucket(bucketKey)) {
        const geometry = this.getPlaceholderGeometry(type);
        const color = type === "cactus" ? 0x4f7a3d : type.includes("pine") ? 0x3c5c34 : 0x5c7a4a;
        this.instancing.getOrCreateBucket(bucketKey, geometry, MaterialFactory.prop(color), 4000);
      }

      const scale = rng.range(0.8, 1.3);
      matrix.compose(
        new THREE.Vector3(worldX, height, worldZ),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rng.range(0, Math.PI * 2)),
        new THREE.Vector3(scale, scale, scale)
      );
      this.instancing.addInstance(bucketKey, matrix);
    }

    return Array.from(touchedKeys);
  }
}
