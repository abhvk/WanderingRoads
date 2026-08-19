import type { Vehicle } from "./Vehicle";
import type { InputManager } from "@core/InputManager";
import { resolveVehicleInput } from "./VehicleInput";

/**
 * VehicleController
 * -------------------
 * Drives one Vehicle from player input each frame, only while it is the
 * "active" (player-entered) vehicle. Game.ts swaps which Vehicle a single
 * VehicleController instance targets on enter/exit, rather than creating a
 * new controller per vehicle — cheap and avoids dangling input listeners.
 */
export class VehicleController {
  private activeVehicle: Vehicle | null = null;

  constructor(private readonly inputManager: InputManager) {}

  setActiveVehicle(vehicle: Vehicle | null): void {
    this.activeVehicle = vehicle;
  }

  get vehicle(): Vehicle | null {
    return this.activeVehicle;
  }

  update(deltaSeconds: number): void {
    if (!this.activeVehicle) return;
    const { throttle, steer, handbrake } = resolveVehicleInput(this.inputManager.state);
    this.activeVehicle.update(deltaSeconds, throttle, steer, handbrake);
  }
}
