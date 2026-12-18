import { createEmptyInputState, type InputActionState } from "../input/InputBindings";
import { KeyboardInput } from "../input/KeyboardInput";
import { MouseInput } from "../input/MouseInput";
import { GamepadInput } from "../input/GamepadInput";
import { TouchInput } from "../input/TouchInput";

/**
 * InputManager
 * -------------
 * Owns all concrete input devices and produces one merged InputActionState
 * per frame. Gameplay systems (CharacterController, VehicleController) only
 * ever read `inputManager.state` — they don't know or care whether input
 * came from keyboard, gamepad, or touch.
 */
export class InputManager {
  readonly state: InputActionState = createEmptyInputState();

  private keyboard: KeyboardInput;
  private mouse: MouseInput;
  private gamepad: GamepadInput;
  private touch: TouchInput | null = null;

  private prevDiscrete: Partial<InputActionState> = {};

  constructor(canvasTarget: HTMLElement, touchSurface?: HTMLElement) {
    this.keyboard = new KeyboardInput(window);
    this.mouse = new MouseInput(canvasTarget);
    this.gamepad = new GamepadInput();
    if (touchSurface) this.touch = new TouchInput(touchSurface);
  }

  /** Call once per frame before systems read `state`. */
  update(): void {
    // Snapshot previous discrete values before resetting
    const discreteKeys: (keyof InputActionState)[] = [
      "interact", "jump", "handbrake", "enterExitVehicle",
      "honk", "photoMode", "pause", "cameraToggle"
    ];
    for (const k of discreteKeys) {
      this.prevDiscrete[k] = Boolean(this.state[k]);
    }

    // reset per-frame state
    const s = this.state;
    s.moveX = 0;
    s.moveY = 0;
    s.lookX = 0;
    s.lookY = 0;
    s.interact = false;
    s.jump = false;
    s.handbrake = false;
    s.enterExitVehicle = false;
    s.honk = false;
    s.photoMode = false;
    s.pause = false;
    s.cameraToggle = false;

    this.keyboard.applyTo(s);
    this.mouse.applyTo(s);
    this.gamepad.applyTo(s);
    this.touch?.applyTo(s);

    s.moveX = Math.max(-1, Math.min(1, s.moveX));
    s.moveY = Math.max(-1, Math.min(1, s.moveY));
  }

  /** True only on the frame a discrete action transitions from false -> true. */
  wasJustPressed(action: keyof InputActionState): boolean {
    const now = Boolean(this.state[action]);
    const was = Boolean(this.prevDiscrete[action]);
    return now && !was;
  }

  dispose(): void {
    this.keyboard.dispose();
    this.mouse.dispose();
    this.touch?.dispose();
  }
}
