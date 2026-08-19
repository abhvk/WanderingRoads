import { KEY_BINDINGS, type InputActionState } from "./InputBindings";

/**
 * KeyboardInput
 * --------------
 * Tracks raw key state and writes derived axis/action values into a shared
 * InputActionState each frame via applyTo().
 */
export class KeyboardInput {
  private pressed = new Set<string>();

  constructor(target: HTMLElement | Window = window) {
    target.addEventListener("keydown", this.onKeyDown as EventListener);
    target.addEventListener("keyup", this.onKeyUp as EventListener);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    this.pressed.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.pressed.delete(e.code);
  };

  /** Merges keyboard-derived values into the shared action state. */
  applyTo(state: InputActionState): void {
    let forward = 0;
    let strafe = 0;

    for (const code of this.pressed) {
      const binding = KEY_BINDINGS[code];
      if (!binding) continue;
      switch (binding) {
        case "moveForward":
          forward += 1;
          break;
        case "moveBack":
          forward -= 1;
          break;
        case "moveLeft":
          strafe -= 1;
          break;
        case "moveRight":
          strafe += 1;
          break;
        default:
          (state as any)[binding] = true;
      }
    }

    state.moveY += forward;
    state.moveX += strafe;
  }

  dispose(target: HTMLElement | Window = window): void {
    target.removeEventListener("keydown", this.onKeyDown as EventListener);
    target.removeEventListener("keyup", this.onKeyUp as EventListener);
  }
}
