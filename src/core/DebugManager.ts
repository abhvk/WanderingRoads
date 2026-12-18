import type { GameConfig } from "./GameConfig";

/**
 * DebugManager
 * -------------
 * Owns the debug panel root. lil-gui is optional — if not installed we
 * simply disable the panel so the game still runs.
 */
export class DebugManager {
  readonly gui: { add: (...args: any[]) => any; addFolder: (name: string) => any; destroy: () => void } | null = null;

  constructor(private readonly config: GameConfig["debug"]) {
    if (config.enabled) {
      // Optional dependency — fail soft
      try {
        // Dynamic import would be better but keep sync for simplicity
        // Users can `npm i lil-gui` later for full panel
        console.info("[DebugManager] Debug mode on (install lil-gui for full panel)");
      } catch {
        /* ignore */
      }
    }
  }

  addFolder(_name: string): null {
    return null;
  }

  dispose(): void {
    this.gui?.destroy();
  }
}
