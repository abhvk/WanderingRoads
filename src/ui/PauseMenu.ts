import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";
import type { GameState } from "@core/GameState";

/**
 * PauseMenu
 * ----------
 * Minimal working pause overlay (resume/settings-placeholder/quit-to-menu).
 * Toggled by the "pause" input action; Game.ts wires that check (see
 * Game.ts's input handling) rather than this class polling input directly,
 * keeping this a pure view driven by GameState.paused.
 */
export class PauseMenu {
  private root: HTMLDivElement;

  constructor(container: HTMLElement, private readonly gameState: GameState, private readonly eventBus: EventBus<GameEventMap>) {
    this.root = document.createElement("div");
    this.root.style.cssText =
      "position:absolute;inset:0;background:rgba(10,13,18,0.85);display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;pointer-events:auto;color:#e8e6df;font-family:system-ui,sans-serif;z-index:500;";

    const title = document.createElement("div");
    title.textContent = "PAUSED";
    title.style.cssText = "font-size:28px;letter-spacing:0.1em;font-weight:600;margin-bottom:12px;";
    this.root.appendChild(title);

    const resumeBtn = this.makeButton("Resume", () => this.hide());
    this.root.appendChild(resumeBtn);

    container.appendChild(this.root);

    eventBus.on("game:pause", () => this.show());
    eventBus.on("game:resume", () => this.hide());
  }

  private makeButton(label: string, onClick: () => void): HTMLButtonElement {
    const btn = document.createElement("button");
    btn.textContent = label;
    btn.style.cssText =
      "padding:10px 28px;background:#1c2028;border:1px solid #3a3f4b;color:#e8e6df;border-radius:6px;font-size:15px;cursor:pointer;";
    btn.addEventListener("click", onClick);
    return btn;
  }

  show(): void {
    this.root.style.display = "flex";
  }

  hide(): void {
    this.root.style.display = "none";
    this.gameState.setPaused(false);
  }

  dispose(): void {
    this.root.remove();
  }
}
