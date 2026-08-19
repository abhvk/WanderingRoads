/**
 * GameConfig
 * -----------
 * Central tunable configuration. Anything here should be safe to change
 * without touching system logic. Split into sub-objects per system so each
 * manager can request just the slice it needs.
 */
export interface GameConfig {
  world: {
    seed: number;
    chunkSize: number;
    /** Chunk render radius around the player, in chunks. */
    viewDistanceChunks: number;
    /** Chunks beyond this radius get unloaded. Should be >= viewDistanceChunks. */
    unloadDistanceChunks: number;
    terrainResolution: number; // vertices per chunk edge
  };
  time: {
    /** How many real seconds correspond to one in-game day. */
    dayLengthSeconds: number;
    startHour: number; // 0-24
  };
  physics: {
    gravity: { x: number; y: number; z: number };
    fixedTimeStepSeconds: number;
    maxSubSteps: number;
  };
  rendering: {
    shadowMapSize: number;
    fogNear: number;
    fogFar: number;
    pixelRatioCap: number;
  };
  vehicles: {
    defaultVehicleId: string;
  };
  debug: {
    enabled: boolean;
    showPhysicsColliders: boolean;
    showChunkBounds: boolean;
  };
}

export const DEFAULT_GAME_CONFIG: GameConfig = {
  world: {
    seed: 1337,
    chunkSize: 128,
    viewDistanceChunks: 4,
    unloadDistanceChunks: 6,
    terrainResolution: 64
  },
  time: {
    dayLengthSeconds: 20 * 60, // 20 real minutes per in-game day
    startHour: 9
  },
  physics: {
    gravity: { x: 0, y: -9.81, z: 0 },
    fixedTimeStepSeconds: 1 / 60,
    maxSubSteps: 4
  },
  rendering: {
    shadowMapSize: 2048,
    fogNear: 60,
    fogFar: 420,
    pixelRatioCap: 2
  },
  vehicles: {
    defaultVehicleId: "car_wanderer"
  },
  debug: {
    enabled: import.meta.env.DEV,
    showPhysicsColliders: false,
    showChunkBounds: false
  }
};
