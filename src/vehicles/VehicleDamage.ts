import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";

/**
 * VehicleDamage
 * --------------
 * Simple health pool with collision-impulse-based damage. Kept intentionally
 * basic (no per-panel deformation) — visual damage state (dents, broken
 * glass swaps) is a rendering-layer concern that can subscribe to
 * "vehicle:damaged" and pick a damage-tier material/mesh swap without this
 * class knowing about rendering at all.
 */
export class VehicleDamage {
  private currentHealth: number;

  constructor(private readonly vehicleId: string, private readonly maxHealth: number, private readonly eventBus: EventBus<GameEventMap>) {
    this.currentHealth = maxHealth;
  }

  /** @param impactSpeedMps relative collision speed; only impacts above a threshold cause damage */
  applyCollisionImpact(impactSpeedMps: number): void {
    const threshold = 4; // m/s, ~14 kph, below this = no damage (gentle bumps are fine)
    if (impactSpeedMps <= threshold) return;

    const amount = (impactSpeedMps - threshold) * 3.5;
    this.currentHealth = Math.max(0, this.currentHealth - amount);
    this.eventBus.emit("vehicle:damaged", { vehicleId: this.vehicleId, amount, currentHealth: this.currentHealth });
  }

  repair(amount: number): void {
    this.currentHealth = Math.min(this.maxHealth, this.currentHealth + amount);
  }

  get isDestroyed(): boolean {
    return this.currentHealth <= 0;
  }

  get healthPercentage(): number {
    return this.currentHealth / this.maxHealth;
  }
}
