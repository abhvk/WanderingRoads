import type { InputActionState } from "./InputBindings";

/**
 * TouchInput
 * -----------
 * Minimal virtual-joystick implementation for mobile. Renders no UI itself —
 * expects a host element (typically supplied by ui/HUD.ts) to provide a
 * joystick base/knob pair. Kept intentionally simple; swap for a fuller
 * on-screen-controls component later without touching consumers of
 * InputActionState.
 */
export class TouchInput {
  private active = false;
  private originX = 0;
  private originY = 0;
  private currentX = 0;
  private currentY = 0;
  readonly maxRadius = 60;

  constructor(private readonly surface: HTMLElement) {
    surface.addEventListener("touchstart", this.onStart, { passive: true });
    surface.addEventListener("touchmove", this.onMove, { passive: true });
    surface.addEventListener("touchend", this.onEnd, { passive: true });
  }

  private onStart = (e: TouchEvent): void => {
    const t = e.changedTouches[0];
    this.active = true;
    this.originX = t.clientX;
    this.originY = t.clientY;
    this.currentX = t.clientX;
    this.currentY = t.clientY;
  };

  private onMove = (e: TouchEvent): void => {
    if (!this.active) return;
    const t = e.changedTouches[0];
    this.currentX = t.clientX;
    this.currentY = t.clientY;
  };

  private onEnd = (): void => {
    this.active = false;
    this.currentX = this.originX;
    this.currentY = this.originY;
  };

  applyTo(state: InputActionState): void {
    if (!this.active) return;
    const dx = this.currentX - this.originX;
    const dy = this.currentY - this.originY;
    state.moveX += Math.max(-1, Math.min(1, dx / this.maxRadius));
    state.moveY += Math.max(-1, Math.min(1, -dy / this.maxRadius));
  }

  dispose(): void {
    this.surface.removeEventListener("touchstart", this.onStart);
    this.surface.removeEventListener("touchmove", this.onMove);
    this.surface.removeEventListener("touchend", this.onEnd);
  }
}
