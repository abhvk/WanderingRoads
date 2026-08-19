import type RAPIER from "@dimforge/rapier3d-compat";
import type { PhysicsWorld } from "./PhysicsWorld";

/**
 * TriggerSystem
 * --------------
 * Manages sensor colliders (Rapier "sensor" = no physical response, only
 * intersection events) and dispatches enter/exit callbacks. Used for: vehicle
 * entry prompts, stair/ladder entry markers (see TraversalSystem), quest
 * areas, discovery zones, resource pickup radii.
 *
 * Rapier's compat build doesn't push collision events automatically unless
 * an EventQueue is stepped alongside the world; this system owns that queue
 * so consumers don't each need their own.
 */
export interface TriggerHandle {
  id: string;
  collider: RAPIER.Collider;
  onEnter?: (otherColliderHandle: number) => void;
  onExit?: (otherColliderHandle: number) => void;
}

export class TriggerSystem {
  private triggers = new Map<number, TriggerHandle>(); // keyed by collider handle

  constructor(private readonly physicsWorld: PhysicsWorld) {}

  registerTrigger(handle: TriggerHandle): void {
    handle.collider.setSensor(true);
    this.triggers.set(handle.collider.handle, handle);
  }

  unregisterTrigger(id: string): void {
    for (const [handle, trigger] of this.triggers) {
      if (trigger.id === id) {
        this.triggers.delete(handle);
        return;
      }
    }
  }

  /** Call once per physics step, immediately after physicsWorld.step(). */
  processEvents(): void {
    this.physicsWorld.eventQueue.drainCollisionEvents((handle1, handle2, started) => {
      const triggerA = this.triggers.get(handle1);
      const triggerB = this.triggers.get(handle2);

      if (triggerA) {
        started ? triggerA.onEnter?.(handle2) : triggerA.onExit?.(handle2);
      }
      if (triggerB) {
        started ? triggerB.onEnter?.(handle1) : triggerB.onExit?.(handle1);
      }
    });
  }
}
