import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";

/**
 * UIManager
 * ----------
 * Owns the DOM overlay root that sits on top of the WebGL canvas, and
 * tracks which named "screen" (pause menu, inventory, map, etc.) is
 * currently open via ui:openScreen / ui:closeScreen events — mirroring the
 * EventBus-driven pattern described in the master spec (UI listens to
 * events rather than systems reaching into UI directly).
 *
 * Individual screens (HUD, PauseMenu, MainMenu, ...) are separate classes
 * that UIManager instantiates and shows/hides; this class does not contain
 * screen-specific markup itself.
 */
export class UIManager {
  readonly root: HTMLDivElement;
  private openScreens = new Set<string>();

  constructor(container: HTMLElement, private readonly eventBus: EventBus<GameEventMap>) {
    this.root = document.createElement("div");
    this.root.id = "ui-root";
    this.root.style.cssText = "position:absolute;inset:0;pointer-events:none;font-family:system-ui,-apple-system,sans-serif;";
    container.appendChild(this.root);

    eventBus.on("ui:openScreen", ({ screen }) => this.openScreens.add(screen));
    eventBus.on("ui:closeScreen", ({ screen }) => this.openScreens.delete(screen));
  }

  isScreenOpen(screen: string): boolean {
    return this.openScreens.has(screen);
  }

  openScreen(screen: string): void {
    this.eventBus.emit("ui:openScreen", { screen });
  }

  closeScreen(screen: string): void {
    this.eventBus.emit("ui:closeScreen", { screen });
  }

  notify(message: string, kind: "info" | "warning" | "success" = "info"): void {
    this.eventBus.emit("ui:notify", { message, kind });
  }
}
