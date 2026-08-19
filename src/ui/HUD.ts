import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";

/**
 * HUD
 * ----
 * Always-visible overlay: fuel gauge, speedometer, clock, and toast
 * notifications. Purely reactive to EventBus — never reads Vehicle/
 * TimeSystem internals directly (see "vehicle:fuelChanged",
 * "vehicle:speedChanged", "time:hourChanged", "ui:notify" listeners below),
 * matching the master spec's explicit UI/gameplay decoupling example.
 */
export class HUD {
  private root: HTMLDivElement;
  private speedEl: HTMLDivElement;
  private fuelFillEl: HTMLDivElement;
  private fuelLabelEl: HTMLDivElement;
  private clockEl: HTMLDivElement;
  private toastEl: HTMLDivElement;
  private toastTimeout: number | null = null;

  constructor(container: HTMLElement, eventBus: EventBus<GameEventMap>) {
    this.root = document.createElement("div");
    this.root.style.cssText = "position:absolute;inset:0;pointer-events:none;color:#e8e6df;";
    container.appendChild(this.root);

    // speedometer
    this.speedEl = document.createElement("div");
    this.speedEl.style.cssText =
      "position:absolute;bottom:24px;right:24px;font-size:38px;font-weight:700;text-shadow:0 2px 6px rgba(0,0,0,0.6);display:none;";
    this.speedEl.textContent = "0 kph";
    this.root.appendChild(this.speedEl);

    // fuel gauge
    const fuelWrap = document.createElement("div");
    fuelWrap.style.cssText = "position:absolute;bottom:24px;left:24px;width:160px;display:none;";
    this.fuelLabelEl = document.createElement("div");
    this.fuelLabelEl.style.cssText = "font-size:12px;opacity:0.8;margin-bottom:4px;letter-spacing:0.05em;";
    this.fuelLabelEl.textContent = "FUEL";
    fuelWrap.appendChild(this.fuelLabelEl);
    const fuelBar = document.createElement("div");
    fuelBar.style.cssText = "width:100%;height:8px;background:rgba(255,255,255,0.15);border-radius:4px;overflow:hidden;";
    this.fuelFillEl = document.createElement("div");
    this.fuelFillEl.style.cssText = "height:100%;width:100%;background:#e0a458;transition:width 0.3s ease, background 0.3s ease;";
    fuelBar.appendChild(this.fuelFillEl);
    fuelWrap.appendChild(fuelBar);
    this.root.appendChild(fuelWrap);
    this.fuelWrapEl = fuelWrap;

    // clock
    this.clockEl = document.createElement("div");
    this.clockEl.style.cssText = "position:absolute;top:20px;right:24px;font-size:16px;letter-spacing:0.08em;text-shadow:0 2px 6px rgba(0,0,0,0.6);";
    this.root.appendChild(this.clockEl);

    // toast
    this.toastEl = document.createElement("div");
    this.toastEl.style.cssText =
      "position:absolute;top:70px;left:50%;transform:translateX(-50%);padding:8px 18px;background:rgba(10,13,18,0.75);border-radius:6px;font-size:14px;opacity:0;transition:opacity 0.25s ease;";
    this.root.appendChild(this.toastEl);

    eventBus.on("vehicle:speedChanged", ({ speedKph }) => {
      this.speedEl.style.display = "block";
      this.speedEl.textContent = `${Math.round(speedKph)} kph`;
    });

    eventBus.on("vehicle:fuelChanged", ({ currentFuel, maxFuel }) => {
      this.fuelWrapEl.style.display = "block";
      const pct = maxFuel > 0 ? (currentFuel / maxFuel) * 100 : 100;
      this.fuelFillEl.style.width = `${pct}%`;
      this.fuelFillEl.style.background = pct < 20 ? "#d9534f" : "#e0a458";
    });

    eventBus.on("time:hourChanged", ({ hour }) => {
      const h = Math.floor(hour) % 24;
      const m = Math.floor((hour % 1) * 60);
      this.clockEl.textContent = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    });

    eventBus.on("ui:notify", ({ message }) => this.showToast(message));

    eventBus.on("vehicle:playerExited", () => {
      this.speedEl.style.display = "none";
      this.fuelWrapEl.style.display = "none";
    });
  }

  private fuelWrapEl: HTMLDivElement;

  private showToast(message: string): void {
    this.toastEl.textContent = message;
    this.toastEl.style.opacity = "1";
    if (this.toastTimeout) window.clearTimeout(this.toastTimeout);
    this.toastTimeout = window.setTimeout(() => {
      this.toastEl.style.opacity = "0";
    }, 2500);
  }

  dispose(): void {
    this.root.remove();
  }
}
