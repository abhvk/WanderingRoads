import * as THREE from "three";
import type { TerrainChunk } from "./TerrainChunk";
import type { ChunkCoord } from "@types/GameTypes";

/**
 * Chunk
 * ------
 * Represents one loaded grid cell of the world: its terrain plus any
 * generated roads/buildings/vegetation/props/landmarks/resources/NPC spawn
 * points. ChunkManager owns the lifecycle (create/load/unload); this class
 * just bookkeeps what belongs to the chunk so it can all be cleaned up
 * together on unload.
 */
export class Chunk {
  readonly coord: ChunkCoord;
  readonly terrain: TerrainChunk;
  readonly spawnedObjects: THREE.Object3D[] = [];
  state: "loading" | "loaded" | "unloading" = "loading";

  constructor(coord: ChunkCoord, terrain: TerrainChunk) {
    this.coord = coord;
    this.terrain = terrain;
  }

  addObject(object: THREE.Object3D): void {
    this.spawnedObjects.push(object);
  }

  get key(): string {
    return `${this.coord.x},${this.coord.z}`;
  }
}
