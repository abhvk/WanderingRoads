/**
 * UpgradeSystem
 * --------------
 * RESERVED EXTENSION POINT — interface documented, minimal working
 * implementation for the multiplier plumbing; the actual upgrade item
 * catalog belongs in gameplay/InventorySystem + public/data/items once
 * ResourceSystem/InventorySystem exist.
 */
import type { VehicleStats } from "./VehicleStats";

export interface UpgradeDefinition {
  id: string;
  slot: string; // must match a VehicleDefinition.upgradeSlots entry
  displayName: string;
  apply: (stats: VehicleStats) => void;
}

export class UpgradeSystem {
  private installed = new Map<string, UpgradeDefinition>(); // keyed by slot

  install(upgrade: UpgradeDefinition, stats: VehicleStats): void {
    this.installed.set(upgrade.slot, upgrade);
    this.recompute(stats);
  }

  uninstall(slot: string, stats: VehicleStats): void {
    this.installed.delete(slot);
    this.recompute(stats);
  }

  private recompute(stats: VehicleStats): void {
    stats.reset();
    for (const upgrade of this.installed.values()) {
      upgrade.apply(stats);
    }
  }

  getInstalled(slot: string): UpgradeDefinition | undefined {
    return this.installed.get(slot);
  }
}
