/**
 * InputBindings
 * --------------
 * Defines the abstract "action" layer that gameplay code reads from, instead
 * of checking raw key codes directly. Each concrete input device
 * (KeyboardInput, GamepadInput, TouchInput) writes into the same
 * InputActionState; consumers never need to know which device is active.
 */
export interface InputActionState {
  // driving / movement axes, -1..1
  moveX: number; // steering / strafe
  moveY: number; // throttle/brake / forward-back
  lookX: number;
  lookY: number;

  // discrete actions
  interact: boolean;
  jump: boolean;
  handbrake: boolean;
  enterExitVehicle: boolean;
  honk: boolean;
  photoMode: boolean;
  pause: boolean;
  cameraToggle: boolean;
}

export function createEmptyInputState(): InputActionState {
  return {
    moveX: 0,
    moveY: 0,
    lookX: 0,
    lookY: 0,
    interact: false,
    jump: false,
    handbrake: false,
    enterExitVehicle: false,
    honk: false,
    photoMode: false,
    pause: false,
    cameraToggle: false
  };
}

export const KEY_BINDINGS: Record<string, keyof InputActionState | "moveForward" | "moveBack" | "moveLeft" | "moveRight"> = {
  KeyW: "moveForward",
  ArrowUp: "moveForward",
  KeyS: "moveBack",
  ArrowDown: "moveBack",
  KeyA: "moveLeft",
  ArrowLeft: "moveLeft",
  KeyD: "moveRight",
  ArrowRight: "moveRight",
  Space: "jump",
  ShiftLeft: "handbrake",
  KeyE: "interact",
  KeyF: "enterExitVehicle",
  KeyH: "honk",
  KeyP: "photoMode",
  Escape: "pause",
  KeyC: "cameraToggle"
};
