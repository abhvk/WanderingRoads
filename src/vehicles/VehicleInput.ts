import type { InputActionState } from "@/input/InputBindings";

/**
 * VehicleInput
 * -------------
 * Pure function module translating the shared InputActionState into the
 * (throttle, steer, handbrake) triple VehiclePhysics expects. Kept separate
 * from VehicleController so input mapping can be unit tested without a
 * physics world.
 */
export interface VehicleInputValues {
  throttle: number; // -1..1
  steer: number; // -1..1
  handbrake: boolean;
}

export function resolveVehicleInput(state: InputActionState): VehicleInputValues {
  return {
    throttle: THREE_clamp(state.moveY),
    steer: THREE_clamp(-state.moveX),
    handbrake: state.handbrake
  };
}

function THREE_clamp(v: number): number {
  return Math.max(-1, Math.min(1, v));
}
