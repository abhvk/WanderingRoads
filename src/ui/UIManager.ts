import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";

/**
 * UIManager
 * ---------
 * Lightweight notification + interaction prompt layer.
 */
export class UIManager {
  private toastEl: HTMLDivElement;
  private promptEl: HTMLDivElement;
  private toastTimer: number | null = null;

  constructor(container: HTMLElement, private readonly eventBus: EventBus<GameEventMap>) {
    this.toastEl = document.createElement("div");
    this.toastEl.style.cssText = `
      position:absolute; top:24px; left:50%; transform:translateX(-50%);
      padding:10px 18px; border-radius:6px; font-size:0.9rem;
      background:rgba(20,18,14,0.88); color:#e8e4d9; pointer-events:none;
      opacity:0; transition:opacity 0.25s ease; z-index:50;
      border:1px solid rgba(200,150,46,0.35);
    `;
    container.appendChild(this.toastEl);

    this.promptEl = document.createElement("div");
    this.promptEl.style.cssText = `
      position:absolute; bottom:28%; left:50%; transform:translateX(-50%);
      padding:8px 16px; border-radius:4px; font-size:0.85rem; letter-spacing:0.03em;
      background:rgba(12,11,9,0.75); color:#c8c2b0; pointer-events:none;
      opacity:0; transition:opacity 0.2s ease; z-index:40;
      border:1px solid rgba(232,228,217,0.15);
    `;
    container.appendChild(this.promptEl);

    this.eventBus.on("ui:notify", (p) => {
      this.notify(p.message, p.type);
    });
    this.eventBus.on("ui:interactionPrompt", (p) => {
      if (p.visible && p.label) {
        this.promptEl.textContent = `[E] ${p.label}`;
        this.promptEl.style.opacity = "1";
      } else {
        this.promptEl.style.opacity = "0";
      }
    });
  }

  notify(message: string, type: "info" | "success" | "warning" | "error" = "info"): void {
    this.toastEl.textContent = message;
    const colors: Record<string, string> = {
      info: "rgba(200,150,46,0.35)",
      success: "rgba(80,180,100,0.45)",
      warning: "rgba(220,160,40,0.5)",
      error: "rgba(200,70,60,0.5)"
    };
    this.toastEl.style.borderColor = colors[type] ?? colors.info;
    this.toastEl.style.opacity = "1";
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.style.opacity = "0";
    }, 2400);
  }

  dispose(): void {
    this.toastEl.remove();
    this.promptEl.remove();
  }
}
