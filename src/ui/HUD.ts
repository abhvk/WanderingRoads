import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";

/**
 * HUD
 * ---
 * On-screen status: controls, speed, fuel, mode.
 */
export class HUD {
  private root: HTMLDivElement;
  private statusEl: HTMLDivElement;

  constructor(container: HTMLElement, _eventBus: EventBus<GameEventMap>) {
    this.root = document.createElement("div");
    this.root.style.cssText = `
      position:absolute; inset:0; pointer-events:none; z-index:30;
      font-family: system-ui, -apple-system, sans-serif;
    `;

    const controlsEl = document.createElement("div");
    controlsEl.style.cssText = `
      position:absolute; bottom:14px; left:14px;
      font-size:0.72rem; color:rgba(232,228,217,0.5);
      line-height:1.5; text-shadow:0 1px 2px rgba(0,0,0,0.7);
    `;
    controlsEl.innerHTML = `
      <div>WASD — Move · Mouse — Look</div>
      <div>Space — Jump · Shift — Run / Handbrake</div>
      <div>F — Enter/Exit vehicle · E — Interact</div>
      <div>Esc — Pause</div>
    `;
    this.root.appendChild(controlsEl);

    this.statusEl = document.createElement("div");
    this.statusEl.style.cssText = `
      position:absolute; bottom:14px; right:14px;
      font-size:0.85rem; color:rgba(232,228,217,0.85);
      text-align:right; line-height:1.55;
      text-shadow:0 1px 3px rgba(0,0,0,0.75);
      min-width:120px;
    `;
    this.statusEl.innerHTML = `<div>On foot</div>`;
    this.root.appendChild(this.statusEl);

    container.appendChild(this.root);
  }

  setStatus(opts: {
    mode: string;
    speedKmh?: number;
    fuelPct?: number;
    vehicleName?: string;
  }): void {
    if (opts.mode === "driving" && opts.vehicleName) {
      const speed = opts.speedKmh ?? 0;
      const fuel = opts.fuelPct ?? 0;
      const fuelColor = fuel < 0.15 ? "#e07a5f" : fuel < 0.35 ? "#e0b040" : "#a8c090";
      this.statusEl.innerHTML = `
        <div style="font-size:0.95rem;color:#e8e4d9">${opts.vehicleName}</div>
        <div>${speed.toFixed(0)} km/h</div>
        <div style="color:${fuelColor}">Fuel ${Math.round(fuel * 100)}%</div>
      `;
    } else {
      this.statusEl.innerHTML = `<div style="color:#c8c2b0">On foot</div>`;
    }
  }

  dispose(): void {
    this.root.remove();
  }
}
