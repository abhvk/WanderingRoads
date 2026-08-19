import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";

/**
 * GameplayManager
 * -----------------
 * Thin orchestrator for gameplay/* systems (mirrors World.ts's role for
 * world/* systems). ResourceSystem is wired here as a working example of
 * the composition pattern; InventorySystem, QuestSystem, MissionSystem,
 * ProgressionSystem plug in here as they're implemented (see their
 * reserved-extension files in this directory).
 */
export class GameplayManager {
  constructor(private readonly eventBus: EventBus<GameEventMap>) {}

  update(_deltaSeconds: number): void {
    // Future: this.resourceSystem.update(), this.questSystem.update(), etc.
  }
}
