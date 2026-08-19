import * as THREE from "three";
import { Chunk } from "./Chunk";
import { TerrainGenerator } from "./TerrainGenerator";
import { VegetationGenerator } from "./VegetationGenerator";
import type { PhysicsWorld } from "@/physics/PhysicsWorld";
import type { SceneManager } from "@rendering/SceneManager";
import type { InstancingManager } from "@rendering/InstancingManager";
import type { WorldConfig } from "./WorldConfig";
import type { EventBus } from "@core/EventBus";
import type { GameEventMap, ChunkCoord } from "@types/GameTypes";
import { worldToChunkCoord } from "./generation/GenerationUtils";

/**
 * ChunkManager
 * -------------
 * Streams chunks in a square radius around the player: loads chunks that
 * enter `viewDistanceChunks`, unloads chunks beyond `unloadDistanceChunks`.
 * Generation work (terrain + vegetation) is currently synchronous per
 * chunk — acceptable at the current chunk size/resolution, but the seam is
 * intentionally isolated here so it can be moved to a Web Worker
 * (WorldStreaming.ts) without touching callers if generation cost grows.
 */
export class ChunkManager {
  private chunks = new Map<string, Chunk>();
  private terrainGenerator: TerrainGenerator;
  private vegetationGenerator: VegetationGenerator;
  private lastPlayerChunk: ChunkCoord = { x: Number.NaN, z: Number.NaN };

  constructor(
    private readonly worldSeed: number,
    private readonly config: WorldConfig,
    private readonly physicsWorld: PhysicsWorld,
    private readonly sceneManager: SceneManager,
    private readonly instancing: InstancingManager,
    private readonly eventBus: EventBus<GameEventMap>,
    terrainGenerator: TerrainGenerator,
    vegetationGenerator: VegetationGenerator
  ) {
    this.terrainGenerator = terrainGenerator;
    this.vegetationGenerator = vegetationGenerator;
  }

  private key(coord: ChunkCoord): string {
    return `${coord.x},${coord.z}`;
  }

  /** Call once per frame (or throttled) with the player's world position. */
  update(playerWorldX: number, playerWorldZ: number): void {
    const playerChunk = worldToChunkCoord(playerWorldX, playerWorldZ, this.config.chunkSize);
    if (playerChunk.x === this.lastPlayerChunk.x && playerChunk.z === this.lastPlayerChunk.z) return;
    this.lastPlayerChunk = playerChunk;

    this.loadChunksAround(playerChunk);
    this.unloadDistantChunks(playerChunk);
  }

  private loadChunksAround(center: ChunkCoord): void {
    const r = this.config.viewDistanceChunks;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const coord: ChunkCoord = { x: center.x + dx, z: center.z + dz };
        if (Math.hypot(dx, dz) > r) continue;
        if (!this.chunks.has(this.key(coord))) {
          this.loadChunk(coord);
        }
      }
    }
  }

  private loadChunk(coord: ChunkCoord): void {
    const terrainChunk = this.terrainGenerator.generateChunk(coord.x, coord.z, this.physicsWorld);
    const chunk = new Chunk(coord, terrainChunk);

    this.sceneManager.addTo("terrain", terrainChunk.mesh);
    this.vegetationGenerator.generateForChunk(coord.x, coord.z, this.config.chunkSize, this.worldSeed);

    chunk.state = "loaded";
    this.chunks.set(chunk.key, chunk);
    this.eventBus.emit("chunk:loaded", { chunkX: coord.x, chunkZ: coord.z });
  }

  private unloadDistantChunks(center: ChunkCoord): void {
    const unloadDist = this.config.unloadDistanceChunks;
    for (const [key, chunk] of this.chunks) {
      const dx = chunk.coord.x - center.x;
      const dz = chunk.coord.z - center.z;
      if (Math.hypot(dx, dz) > unloadDist) {
        this.unloadChunk(chunk);
        this.chunks.delete(key);
      }
    }
  }

  private unloadChunk(chunk: Chunk): void {
    this.sceneManager.removeFrom("terrain", chunk.terrain.mesh);
    chunk.terrain.dispose(this.physicsWorld);
    for (const obj of chunk.spawnedObjects) {
      obj.parent?.remove(obj);
    }
    this.eventBus.emit("chunk:unloaded", { chunkX: chunk.coord.x, chunkZ: chunk.coord.z });

    // Note: instanced vegetation buckets are shared across all chunks (see
    // InstancingManager) rather than per-chunk, so they are intentionally
    // NOT reset here. Once vegetation instances need true per-chunk
    // eviction (large worlds, memory pressure), track instance index
    // ranges per chunk and remove/compact just those ranges.
  }

  getLoadedChunkCount(): number {
    return this.chunks.size;
  }

  getChunk(coord: ChunkCoord): Chunk | undefined {
    return this.chunks.get(this.key(coord));
  }
}
