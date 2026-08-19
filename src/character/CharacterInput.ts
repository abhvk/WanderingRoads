import type { InputActionState } from "@/input/InputBindings";

/**
 * CharacterInput
 * ---------------
 * Thin translation layer, mirroring VehicleInput.ts's pattern: keeps input
 * mapping testable independent of CharacterController/physics.
 */
export interface CharacterInputValues {
  moveX: number;
  moveY: number;
  wantsJump: boolean;
  wantsInteract: boolean;
  wantsEnterVehicle: boolean;
}

export function resolveCharacterInput(state: InputActionState): CharacterInputValues {
  return {
    moveX: state.moveX,
    moveY: state.moveY,
    wantsJump: state.jump,
    wantsInteract: state.interact,
    wantsEnterVehicle: state.enterExitVehicle
  };
}
