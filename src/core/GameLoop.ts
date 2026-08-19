/**
 * GameLoop
 * ---------
 * Drives the requestAnimationFrame loop and exposes both a variable-step
 * "render" tick and a fixed-step "physics/simulation" tick, decoupled from
 * frame rate. Game.ts wires callbacks into this; the loop itself knows
 * nothing about game systems.
 */

export type FrameCallback = (deltaSeconds: number) => void;
export type FixedStepCallback = (fixedDeltaSeconds: number) => void;

export class GameLoop {
  private rafHandle: number | null = null;
  private lastTimeMs = 0;
  private accumulatorSeconds = 0;
  private running = false;

  private onFrame: FrameCallback | null = null;
  private onFixedStep: FixedStepCallback | null = null;

  constructor(private readonly fixedTimeStepSeconds: number, private readonly maxDeltaSeconds = 0.25) {}

  setFrameCallback(cb: FrameCallback): void {
    this.onFrame = cb;
  }

  setFixedStepCallback(cb: FixedStepCallback): void {
    this.onFixedStep = cb;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTimeMs = performance.now();
    this.rafHandle = requestAnimationFrame(this.tick);
  }

  stop(): void {
    this.running = false;
    if (this.rafHandle !== null) {
      cancelAnimationFrame(this.rafHandle);
      this.rafHandle = null;
    }
  }

  isRunning(): boolean {
    return this.running;
  }

  private tick = (nowMs: number): void => {
    if (!this.running) return;

    let deltaSeconds = (nowMs - this.lastTimeMs) / 1000;
    this.lastTimeMs = nowMs;
    deltaSeconds = Math.min(deltaSeconds, this.maxDeltaSeconds); // avoid spiral of death on tab-refocus

    this.accumulatorSeconds += deltaSeconds;
    while (this.accumulatorSeconds >= this.fixedTimeStepSeconds) {
      this.onFixedStep?.(this.fixedTimeStepSeconds);
      this.accumulatorSeconds -= this.fixedTimeStepSeconds;
    }

    this.onFrame?.(deltaSeconds);

    this.rafHandle = requestAnimationFrame(this.tick);
  };
}
