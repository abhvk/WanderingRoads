/**
 * GameState
 * ----------
 * Small, observable container for global game mode flags that many systems
 * need to read (paused, on-foot vs driving, active vehicle id, etc).
 * This is NOT a dumping ground for feature data — gameplay-specific state
 * (inventory, quests, resources) lives in its own system under gameplay/.
 */
import type { EventBus } from "./EventBus";
import type { GameEventMap } from "@types/GameTypes";

export type PlayerMode = "on-foot" | "driving" | "photo-mode" | "menu";

export class GameState {
  private _paused = false;
  private _mode: PlayerMode = "on-foot";
  private _activeVehicleId: string | null = null;

  constructor(private readonly eventBus: EventBus<GameEventMap>) {}

  get paused(): boolean {
    return this._paused;
  }

  setPaused(paused: boolean): void {
    if (this._paused === paused) return;
    this._paused = paused;
    this.eventBus.emit(paused ? "game:pause" : "game:resume", {});
  }

  get mode(): PlayerMode {
    return this._mode;
  }

  setMode(mode: PlayerMode): void {
    this._mode = mode;
  }

  get activeVehicleId(): string | null {
    return this._activeVehicleId;
  }

  setActiveVehicleId(id: string | null): void {
    this._activeVehicleId = id;
  }
}
