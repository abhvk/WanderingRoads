import Stats from "stats.js";

/**
 * PerformanceMonitor
 * ---------------------
 * Thin wrapper around stats.js. Only mounted when DebugManager reports
 * debug mode enabled (see Game.ts wiring) — no perf overhead in production
 * builds.
 */
export class PerformanceMonitor {
  private stats: Stats;

  constructor(container: HTMLElement) {
    this.stats = new Stats();
    this.stats.showPanel(0);
    this.stats.dom.style.position = "absolute";
    this.stats.dom.style.top = "0";
    this.stats.dom.style.left = "0";
    container.appendChild(this.stats.dom);
  }

  begin(): void {
    this.stats.begin();
  }

  end(): void {
    this.stats.end();
  }

  dispose(): void {
    this.stats.dom.remove();
  }
}
