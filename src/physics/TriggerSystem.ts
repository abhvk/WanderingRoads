import type { PhysicsWorld } from "./PhysicsWorld";

/**
 * TriggerSystem
 * -------------
 * Lightweight helper that processes Rapier collision events each fixed step.
 * Higher-level systems (interaction, locations, quests) can register interest
 * in specific collider handles later.
 */
export class TriggerSystem {
  private activePairs = new Set<string>();

  constructor(private readonly physicsWorld: PhysicsWorld) {}

  processEvents(): void {
    this.physicsWorld.drainEvents((h1, h2, started) => {
      const key = h1 < h2 ? `${h1}:${h2}` : `${h2}:${h1}`;
      if (started) {
        this.activePairs.add(key);
      } else {
        this.activePairs.delete(key);
      }
    });
  }

  isActive(handleA: number, handleB: number): boolean {
    const key = handleA < handleB ? `${handleA}:${handleB}` : `${handleB}:${handleA}`;
    return this.activePairs.has(key);
  }
}
