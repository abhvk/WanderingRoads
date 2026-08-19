import type { ResourceDefinition } from "./ResourceDefinition";

/**
 * ResourceRegistry
 * ------------------
 * Mirrors VehicleRegistry/BiomeManager's pattern: central lookup for
 * ResourceDefinitions by id, seeded from a future
 * public/data/items/*.json set. Minimal working implementation (the data
 * table itself is a reserved extension point pending InventorySystem's
 * exact needs).
 */
export class ResourceRegistry {
  private definitions = new Map<string, ResourceDefinition>();

  register(definition: ResourceDefinition): void {
    this.definitions.set(definition.id, definition);
  }

  get(id: string): ResourceDefinition | undefined {
    return this.definitions.get(id);
  }
}
