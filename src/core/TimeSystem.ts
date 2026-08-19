import type { EventBus } from "./EventBus";
import type { GameEventMap, Updatable } from "@types/GameTypes";
import type { GameConfig } from "./GameConfig";

/**
 * TimeSystem
 * -----------
 * Tracks in-game elapsed time and derives hour-of-day (0-24). Emits
 * "time:tick" every frame and "time:hourChanged" when the integer hour
 * rolls over, so lighting/weather/NPC-schedule systems can react without
 * polling.
 */
export class TimeSystem implements Updatable {
  private elapsedSeconds: number;
  private lastEmittedHour = -1;

  constructor(
    private readonly eventBus: EventBus<GameEventMap>,
    private readonly config: GameConfig["time"]
  ) {
    this.elapsedSeconds = (config.startHour / 24) * config.dayLengthSeconds;
  }

  update(deltaSeconds: number): void {
    this.elapsedSeconds += deltaSeconds;
    this.eventBus.emit("time:tick", { deltaSeconds, elapsedSeconds: this.elapsedSeconds });

    const hour = Math.floor(this.hourOfDay);
    if (hour !== this.lastEmittedHour) {
      this.lastEmittedHour = hour;
      this.eventBus.emit("time:hourChanged", { hour, isDaytime: this.isDaytime });
    }
  }

  /** Fractional hour of day, 0 (midnight) to 24. */
  get hourOfDay(): number {
    const dayFraction = (this.elapsedSeconds % this.config.dayLengthSeconds) / this.config.dayLengthSeconds;
    return dayFraction * 24;
  }

  /** 0 = midnight, 1 = solar noon, 0 = midnight again (smooth sine-friendly value). */
  get sunHeightFactor(): number {
    return Math.sin((this.hourOfDay / 24) * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5;
  }

  get isDaytime(): boolean {
    return this.hourOfDay >= 6 && this.hourOfDay < 19;
  }

  setHour(hour: number): void {
    this.elapsedSeconds = (hour / 24) * this.config.dayLengthSeconds;
  }
}
