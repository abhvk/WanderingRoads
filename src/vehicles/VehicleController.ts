import type { InputManager } from "@core/InputManager";
import type { Vehicle } from "./Vehicle";

/**
 * VehicleController
 * -----------------
 * Arcade-style driving with better weight, steering, and handbrake feel.
 */
export class VehicleController {
  private _vehicle: Vehicle | null = null;
  private currentSteer = 0;

  constructor(private readonly inputManager: InputManager) {}

  get vehicle(): Vehicle | null {
    return this._vehicle;
  }

  setActiveVehicle(vehicle: Vehicle | null): void {
    this._vehicle = vehicle;
    this.currentSteer = 0;
  }

  update(dt: number): void {
    const vehicle = this._vehicle;
    if (!vehicle) return;

    const state = this.inputManager.state;
    const def = vehicle.definition;
    const speed = vehicle.getHorizontalSpeed();

    // Steering — less effective at high speed
    const speedFactor = clamp(1 - speed / 28, 0.25, 1);
    const targetSteer = state.moveX * def.steering.maxSteerAngleRadians * speedFactor;
    const steerRate = def.steering.steerSpeed * dt;
    if (this.currentSteer < targetSteer) {
      this.currentSteer = Math.min(targetSteer, this.currentSteer + steerRate);
    } else {
      this.currentSteer = Math.max(targetSteer, this.currentSteer - steerRate);
    }
    vehicle.applySteering(this.currentSteer, dt);

    const throttle = state.moveY;

    if (vehicle.fuel.current <= 0) {
      vehicle.applyBrake(0.15);
      return;
    }

    if (throttle > 0.05) {
      const topSpeedApprox = 22;
      const power = 1 - Math.min(0.85, speed / topSpeedApprox);
      vehicle.applyEngineForce(throttle * def.engine.maxForwardForce * power);
    } else if (throttle < -0.05) {
      if (speed > 1.5) {
        vehicle.applyBrake(Math.abs(throttle));
      } else {
        vehicle.applyEngineForce(throttle * def.engine.maxReverseForce);
      }
    }

    if (state.handbrake) {
      vehicle.applyBrake(1.2);
      if (Math.abs(this.currentSteer) > 0.05 && speed > 4) {
        vehicle.rigidBody.applyTorqueImpulse(
          { x: 0, y: this.currentSteer * speed * 0.35 * dt * 25, z: 0 },
          true
        );
      }
    } else if (Math.abs(throttle) < 0.05) {
      vehicle.applyBrake(0.12);
    }

    if (Math.abs(throttle) > 0.1) {
      vehicle.fuel.current = Math.max(
        0,
        vehicle.fuel.current -
          def.fuel.consumptionPerSecondAtFullThrottle * Math.abs(throttle) * dt
      );
    }
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
