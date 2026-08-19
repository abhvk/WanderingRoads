import { BiomeManager } from "./BiomeManager";
import { TerrainGenerator } from "./TerrainGenerator";
import { VegetationGenerator } from "./VegetationGenerator";
import { ChunkManager } from "./ChunkManager";
import { RoadGenerator } from "./RoadGenerator";
import { RoadNetwork } from "./RoadNetwork";
import { ChunkObjectRegistry } from "./ChunkObjectRegistry";
import type { WorldConfig } from "./WorldConfig";
import type { PhysicsWorld } from "@/physics/PhysicsWorld";
import type { SceneManager } from "@rendering/SceneManager";
import type { InstancingManager } from "@rendering/InstancingManager";
import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";

/**
 * World
 * ------
 * Top-level facade for everything "the world" — composes BiomeManager,
 * TerrainGenerator, VegetationGenerator, ChunkManager, RoadNetwork, and
 * ChunkObjectRegistry. Game.ts talks to World, not to the individual world/
 * subsystems directly, keeping Game.ts thin per the architecture
 * requirement ("Game class orchestrates, doesn't implement").
 */
export class World {
  readonly biomeManager: BiomeManager;
  readonly terrainGenerator: TerrainGenerator;
  readonly vegetationGenerator: VegetationGenerator;
  readonly chunkManager: ChunkManager;
  readonly roadGenerator: RoadGenerator;
  readonly roadNetwork = new RoadNetwork();
  readonly objectRegistry = new ChunkObjectRegistry();

  constructor(
    readonly seed: number,
    config: WorldConfig,
    physicsWorld: PhysicsWorld,
    sceneManager: SceneManager,
    instancing: InstancingManager,
    eventBus: EventBus<GameEventMap>
  ) {
    this.biomeManager = new BiomeManager(seed);
    this.terrainGenerator = new TerrainGenerator(seed, this.biomeManager, config);
    this.vegetationGenerator = new VegetationGenerator(this.terrainGenerator.heightmap, this.biomeManager, instancing);
    this.roadGenerator = new RoadGenerator(this.terrainGenerator.heightmap);

    this.chunkManager = new ChunkManager(
      seed,
      config,
      physicsWorld,
      sceneManager,
      instancing,
      eventBus,
      this.terrainGenerator,
      this.vegetationGenerator
    );
  }

  /** Convenience passthrough — call once per frame with player world position. */
  update(playerWorldX: number, playerWorldZ: number): void {
    this.chunkManager.update(playerWorldX, playerWorldZ);
  }

  getHeightAt(worldX: number, worldZ: number): number {
    return this.terrainGenerator.heightmap.getHeightAt(worldX, worldZ);
  }
}
