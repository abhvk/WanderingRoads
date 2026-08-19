import type { InputActionState } from "./InputBindings";

/**
 * MouseInput
 * -----------
 * Tracks pointer-lock delta movement for camera look. Sensitivity is
 * intentionally kept here (device-specific) rather than in CameraController.
 */
export class MouseInput {
  private deltaX = 0;
  private deltaY = 0;
  sensitivity = 0.0025;

  constructor(private readonly target: HTMLElement) {
    target.addEventListener("mousemove", this.onMouseMove);
    target.addEventListener("click", this.requestPointerLock);
  }

  private requestPointerLock = (): void => {
    this.target.requestPointerLock?.();
  };

  private onMouseMove = (e: MouseEvent): void => {
    if (document.pointerLockElement !== this.target) return;
    this.deltaX += e.movementX;
    this.deltaY += e.movementY;
  };

  /** Merges + resets accumulated look delta into the shared action state. */
  applyTo(state: InputActionState): void {
    state.lookX += this.deltaX * this.sensitivity;
    state.lookY += this.deltaY * this.sensitivity;
    this.deltaX = 0;
    this.deltaY = 0;
  }

  dispose(): void {
    this.target.removeEventListener("mousemove", this.onMouseMove);
    this.target.removeEventListener("click", this.requestPointerLock);
  }
}
