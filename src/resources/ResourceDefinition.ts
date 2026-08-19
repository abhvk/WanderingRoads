/**
 * ResourceDefinition
 * ---------------------
 * Data shape for a collectible resource type (matches the resource id
 * strings already referenced in BiomeDefinition.resources.types, e.g.
 * "scrap_metal", "ore", "wood"). Kept minimal until InventorySystem needs
 * richer fields (stack size, sell value, crafting use).
 */
export interface ResourceDefinition {
  id: string;
  displayName: string;
  stackSize: number;
}
