/**
 * PerformanceMonitor
 * ---------------------
 * Lightweight FPS overlay that does not require stats.js.
 */
export class PerformanceMonitor {
  private el: HTMLDivElement;
  private frames = 0;
  private lastTime = performance.now();
  private fps = 0;

  constructor(container: HTMLElement) {
    this.el = document.createElement("div");
    this.el.style.cssText = `
      position:absolute; top:8px; left:8px; z-index:200;
      font:12px/1.2 monospace; color:#8f8; background:rgba(0,0,0,0.5);
      padding:4px 8px; border-radius:3px; pointer-events:none;
    `;
    this.el.textContent = "— fps";
    container.appendChild(this.el);
  }

  begin(): void {
    this.frames++;
    const now = performance.now();
    if (now - this.lastTime >= 1000) {
      this.fps = Math.round((this.frames * 1000) / (now - this.lastTime));
      this.el.textContent = `${this.fps} fps`;
      this.frames = 0;
      this.lastTime = now;
    }
  }

  end(): void {
    // no-op (begin already samples)
  }

  dispose(): void {
    this.el.remove();
  }
}
