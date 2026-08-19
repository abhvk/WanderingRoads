import type { InputActionState } from "./InputBindings";

/**
 * GamepadInput
 * -------------
 * Reads the first connected standard-mapping gamepad each frame. Polling
 * (not events) is intentional — the Gamepad API requires polling for
 * button/axis state.
 */
export class GamepadInput {
  private gamepadIndex: number | null = null;

  constructor() {
    window.addEventListener("gamepadconnected", (e) => {
      this.gamepadIndex = e.gamepad.index;
    });
    window.addEventListener("gamepaddisconnected", (e) => {
      if (this.gamepadIndex === e.gamepad.index) this.gamepadIndex = null;
    });
  }

  applyTo(state: InputActionState): void {
    if (this.gamepadIndex === null) return;
    const pad = navigator.getGamepads()[this.gamepadIndex];
    if (!pad) return;

    const deadzone = 0.15;
    const ax = (v: number) => (Math.abs(v) < deadzone ? 0 : v);

    state.moveX += ax(pad.axes[0] ?? 0);
    state.moveY += -ax(pad.axes[1] ?? 0);
    state.lookX += ax(pad.axes[2] ?? 0) * 2;
    state.lookY += ax(pad.axes[3] ?? 0) * 2;

    if (pad.buttons[0]?.pressed) state.jump = true; // A
    if (pad.buttons[1]?.pressed) state.enterExitVehicle = true; // B
    if (pad.buttons[2]?.pressed) state.interact = true; // X
    if (pad.buttons[9]?.pressed) state.pause = true; // Start
    if (pad.buttons[10]?.pressed) state.handbrake = true; // L3
  }
}
