import GUI from "lil-gui";
import type { GameConfig } from "./GameConfig";

/**
 * DebugManager
 * -------------
 * Owns the lil-gui debug panel root. Individual systems add their own
 * folders (see debug/WorldDebug.ts, VehicleDebug.ts, PhysicsDebug.ts)
 * rather than this class knowing about every system's internals — it just
 * provides the shared GUI root and top-level config toggles.
 */
export class DebugManager {
  readonly gui: GUI | null;

  constructor(private readonly config: GameConfig["debug"]) {
    this.gui = config.enabled ? new GUI({ title: "Wandering Roads — Debug" }) : null;
    if (this.gui) {
      this.gui.add(config, "showPhysicsColliders");
      this.gui.add(config, "showChunkBounds");
    }
  }

  addFolder(name: string): GUI | null {
    return this.gui?.addFolder(name) ?? null;
  }

  dispose(): void {
    this.gui?.destroy();
  }
}
