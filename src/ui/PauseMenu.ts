import type { GameState } from "@core/GameState";
import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";

/**
 * PauseMenu
 * ---------
 * Simple overlay shown when the game is paused.
 */
export class PauseMenu {
  private overlay: HTMLDivElement;

  constructor(
    container: HTMLElement,
    private readonly gameState: GameState,
    private readonly eventBus: EventBus<GameEventMap>
  ) {
    this.overlay = document.createElement("div");
    this.overlay.style.cssText = `
      position:absolute; inset:0; display:none;
      align-items:center; justify-content:center;
      background:rgba(8,7,6,0.72); z-index:100;
      flex-direction:column; gap:12px;
    `;
    this.overlay.innerHTML = `
      <div style="font-size:1.6rem; letter-spacing:0.12em; color:#e8e4d9;">PAUSED</div>
      <div style="font-size:0.85rem; color:#a8a090;">Press Esc to resume</div>
    `;
    container.appendChild(this.overlay);

    this.eventBus.on("game:pause", () => {
      this.overlay.style.display = "flex";
    });
    this.eventBus.on("game:resume", () => {
      this.overlay.style.display = "none";
    });
  }

  dispose(): void {
    this.overlay.remove();
  }
}
