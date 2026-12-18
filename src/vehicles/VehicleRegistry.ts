import type { VehicleDefinition } from "./VehicleDefinition";
import { VEHICLE_DEFINITIONS } from "@/data/VehicleData";

/**
 * VehicleRegistry
 * ---------------
 * Lookup table for vehicle definitions. Game systems request by id.
 */
export class VehicleRegistry {
  private definitions = new Map<string, VehicleDefinition>();

  constructor() {
    for (const [id, def] of Object.entries(VEHICLE_DEFINITIONS)) {
      this.definitions.set(id, def);
    }
  }

  get(id: string): VehicleDefinition {
    const def = this.definitions.get(id);
    if (!def) {
      throw new Error(`Vehicle definition not found: ${id}`);
    }
    return def;
  }

  has(id: string): boolean {
    return this.definitions.has(id);
  }

  list(): VehicleDefinition[] {
    return Array.from(this.definitions.values());
  }
}
