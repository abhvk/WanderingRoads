/**
 * GameTypes
 * ---------
 * Central event map and shared types. All systems emit/listen through
 * EventBus using these shapes so systems stay decoupled.
 */

export type Updatable = {
  update(deltaSeconds: number): void;
};

export interface GameEventMap {
  "game:ready": Record<string, never>;
  "game:pause": Record<string, never>;
  "game:resume": Record<string, never>;

  "character:traversalStateChanged": { previous: string; current: string };
  "character:interactionAvailable": { interactionId: string; label: string };
  "character:interactionUsed": { interactionId: string };

  "vehicle:playerEntered": { vehicleId: string };
  "vehicle:playerExited": { vehicleId: string };

  "world:chunkLoaded": { chunkX: number; chunkZ: number };
  "world:chunkUnloaded": { chunkX: number; chunkZ: number };

  "ui:notify": { message: string; type: "info" | "success" | "warning" | "error" };
  "ui:interactionPrompt": { visible: boolean; label?: string };

  // Allow additional events without breaking typing for now
  [key: string]: unknown;
}
