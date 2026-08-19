/**
 * BuildingDefinition
 * --------------------
 * Data shape for a procedurally-assembled building. Consumed by
 * BuildingGenerator (see BuildingGenerator.ts for the reserved extension
 * point) and, per the master spec's vertical-access requirements, links
 * directly to a floor/traversal graph so multi-floor buildings expose their
 * stair/ladder connectivity to gameplay systems (NPCs, quests).
 */
export type BuildingType =
  | "house" | "shop" | "warehouse" | "garage" | "gas_station"
  | "workshop" | "tower" | "industrial" | "settlement_building" | "ruins" | "cabin" | "landmark";

export interface BuildingModuleRef {
  moduleType: "foundation" | "wall" | "window" | "door" | "roof" | "balcony" | "sign" | "decoration" | "damage" | "prop" | "stairs" | "ladder" | "floor" | "landing";
  variantId: string;
}

export interface BuildingFloorDefinition {
  floorIndex: number;
  floorHeight: number;
  modules: BuildingModuleRef[];
  /** id of the stairs/ladder module connecting this floor to floorIndex + 1, if any */
  verticalAccessToNextFloor?: string;
}

export interface BuildingDefinition {
  id: string;
  type: BuildingType;
  width: number;
  depth: number;
  floors: BuildingFloorDefinition[];
  materialPaletteId: string;
  damageLevel: number; // 0 = pristine, 1 = fully ruined
}
