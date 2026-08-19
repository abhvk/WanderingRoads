import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";

/**
 * FuelSystem
 * -----------
 * Tracks current fuel for one vehicle and emits "vehicle:fuelChanged"
 * whenever it changes, so UI (FuelUI.ts) reacts via EventBus instead of
 * polling or reaching into Vehicle internals directly (per the master
 * spec's example: "The UI should listen to the event rather than directly
 * modifying vehicle internals").
 */
export class FuelSystem {
  private currentFuel: number;

  constructor(
    private readonly vehicleId: string,
    private readonly capacityLiters: number,
    private readonly consumptionPerSecondAtFullThrottle: number,
    private readonly eventBus: EventBus<GameEventMap>
  ) {
    this.currentFuel = capacityLiters;
  }

  /** @param throttleMagnitude 0..1 absolute throttle applied this frame */
  update(deltaSeconds: number, throttleMagnitude: number): void {
    if (this.currentFuel <= 0 || this.capacityLiters <= 0) return;

    const consumed = this.consumptionPerSecondAtFullThrottle * Math.abs(throttleMagnitude) * deltaSeconds;
    if (consumed <= 0) return;

    this.currentFuel = Math.max(0, this.currentFuel - consumed);
    this.eventBus.emit("vehicle:fuelChanged", {
      vehicleId: this.vehicleId,
      currentFuel: this.currentFuel,
      maxFuel: this.capacityLiters
    });
  }

  refuel(amountLiters: number): void {
    this.currentFuel = Math.min(this.capacityLiters, this.currentFuel + amountLiters);
    this.eventBus.emit("vehicle:fuelChanged", {
      vehicleId: this.vehicleId,
      currentFuel: this.currentFuel,
      maxFuel: this.capacityLiters
    });
  }

  get isEmpty(): boolean {
    return this.currentFuel <= 0;
  }

  get current(): number {
    return this.currentFuel;
  }

  get percentage(): number {
    return this.capacityLiters > 0 ? this.currentFuel / this.capacityLiters : 1;
  }
}
