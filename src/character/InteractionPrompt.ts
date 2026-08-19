/**
 * InteractionPrompt
 * -------------------
 * Small DOM-side listener that shows/hides an on-screen "[E] Interact" style
 * prompt based on InteractionSystem's EventBus events. Kept in character/
 * rather than ui/ since it's tightly coupled to interaction semantics, but
 * it only touches the DOM — no game state.
 */
import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";

export class InteractionPrompt {
  private element: HTMLDivElement;

  constructor(private readonly eventBus: EventBus<GameEventMap>, container: HTMLElement) {
    this.element = document.createElement("div");
    this.element.style.cssText =
      "position:absolute;bottom:18%;left:50%;transform:translateX(-50%);padding:8px 16px;background:rgba(10,13,18,0.75);color:#e8e6df;border-radius:6px;font-family:system-ui,sans-serif;font-size:14px;display:none;pointer-events:none;";
    container.appendChild(this.element);

    let lastId: string | null = null;
    eventBus.on("character:interactionAvailable", ({ label }) => {
      this.element.textContent = `[E] ${label}`;
      this.element.style.display = "block";
    });
    eventBus.on("character:interactionUsed", () => {
      this.element.style.display = "none";
    });
  }

  hide(): void {
    this.element.style.display = "none";
  }

  dispose(): void {
    this.element.remove();
  }
}
