/**
 * GameEventMap
 * -------------
 * The single registry of every event that flows through the EventBus.
 * To add a new event: add a key + payload type here. Every emitter/listener
 * in the codebase gets full autocomplete + type-checking from this map.
 */
export interface GameEventMap {
  // --- lifecycle ---
  "game:ready": {};
  "game:pause": {};
  "game:resume": {};

  // --- time / environment ---
  "time:tick": { deltaSeconds: number; elapsedSeconds: number };
  "time:hourChanged": { hour: number; isDaytime: boolean };
  "weather:changed": { weatherType: string; intensity: number };

  // --- world / chunks ---
  "chunk:loaded": { chunkX: number; chunkZ: number };
  "chunk:unloaded": { chunkX: number; chunkZ: number };
  "world:seedChanged": { seed: number };

  // --- vehicle ---
  "vehicle:spawned": { vehicleId: string; definitionId: string };
  "vehicle:fuelChanged": { vehicleId: string; currentFuel: number; maxFuel: number };
  "vehicle:speedChanged": { vehicleId: string; speedKph: number };
  "vehicle:damaged": { vehicleId: string; amount: number; currentHealth: number };
  "vehicle:playerEntered": { vehicleId: string };
  "vehicle:playerExited": { vehicleId: string };

  // --- character / traversal ---
  "character:traversalStateChanged": { previous: string; current: string };
  "character:interactionAvailable": { interactionId: string; label: string };
  "character:interactionUsed": { interactionId: string };

  // --- gameplay ---
  "resource:collected": { resourceId: string; amount: number };
  "quest:updated": { questId: string; stage: string };
  "discovery:made": { locationId: string; name: string };

  // --- ui ---
  "ui:notify": { message: string; kind: "info" | "warning" | "success" };
  "ui:openScreen": { screen: string };
  "ui:closeScreen": { screen: string };
}

export type GameEventName = keyof GameEventMap;

/** Simple RNG-friendly seed type used throughout world generation. */
export type Seed = number;

/** 2D integer coordinate used for chunk addressing. */
export interface ChunkCoord {
  x: number;
  z: number;
}

/** Common lifecycle contract implemented by most managers/systems. */
export interface Updatable {
  update(deltaSeconds: number): void;
}

export interface Disposable {
  dispose(): void;
}
