import type { VehicleDefinition } from "./VehicleDefinition";
import { VEHICLE_DEFINITIONS } from "@/data/VehicleData";

/**
 * VehicleRegistry
 * -----------------
 * Central lookup for VehicleDefinitions by id. New vehicle types are added
 * by registering a definition here (or, once DataLoader reads
 * public/data/vehicles/*.json, by dropping in a new JSON file) — no changes
 * needed to Vehicle/VehiclePhysics/VehicleController.
 */
export class VehicleRegistry {
  private definitions = new Map<string, VehicleDefinition>();

  constructor(seedDefinitions: Record<string, VehicleDefinition> = VEHICLE_DEFINITIONS) {
    for (const def of Object.values(seedDefinitions)) {
      this.register(def);
    }
  }

  register(definition: VehicleDefinition): void {
    this.definitions.set(definition.id, definition);
  }

  get(id: string): VehicleDefinition {
    const def = this.definitions.get(id);
    if (!def) throw new Error(`[VehicleRegistry] Unknown vehicle definition id "${id}"`);
    return def;
  }

  getAll(): VehicleDefinition[] {
    return Array.from(this.definitions.values());
  }

  getByCategory(category: VehicleDefinition["category"]): VehicleDefinition[] {
    return this.getAll().filter((d) => d.category === category);
  }
}
