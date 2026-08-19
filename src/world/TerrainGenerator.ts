import { TerrainChunk } from "./TerrainChunk";
import { HeightmapGenerator } from "./HeightmapGenerator";
import type { BiomeManager } from "./BiomeManager";
import type { PhysicsWorld } from "@/physics/PhysicsWorld";
import type { WorldConfig } from "./WorldConfig";

/**
 * TerrainGenerator
 * ------------------
 * Thin orchestrator: owns the single shared HeightmapGenerator instance and
 * produces a fully-built TerrainChunk (mesh + physics) for any chunk
 * coordinate. ChunkManager calls this; it contains no biome-specific
 * branching itself (that lives in BiomeDefinition data + HeightmapGenerator
 * blending).
 */
export class TerrainGenerator {
  readonly heightmap: HeightmapGenerator;

  constructor(private readonly worldSeed: number, private readonly biomeManager: BiomeManager, private readonly config: WorldConfig) {
    this.heightmap = new HeightmapGenerator(worldSeed, biomeManager);
  }

  generateChunk(chunkX: number, chunkZ: number, physicsWorld: PhysicsWorld): TerrainChunk {
    const chunk = new TerrainChunk(chunkX, chunkZ, this.config.chunkSize, this.config.terrainResolution, this.heightmap, this.biomeManager);
    chunk.buildPhysics(physicsWorld, this.config.chunkSize, this.config.terrainResolution);
    return chunk;
  }
}
