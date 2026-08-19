import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";

/**
 * ResourceSystem
 * ----------------
 * Minimal working slice: tracks collected-resource counts and emits
 * "resource:collected" (ResourceNode.collect(), once implemented, calls
 * into this rather than mutating shared state directly). Full
 * carry-weight/stack-limit logic belongs in InventorySystem once it exists.
 */
export class ResourceSystem {
  private counts = new Map<string, number>();

  constructor(private readonly eventBus: EventBus<GameEventMap>) {}

  collect(resourceId: string, amount: number): void {
    this.counts.set(resourceId, (this.counts.get(resourceId) ?? 0) + amount);
    this.eventBus.emit("resource:collected", { resourceId, amount });
  }

  getCount(resourceId: string): number {
    return this.counts.get(resourceId) ?? 0;
  }
}
