/**
 * LocationDefinition
 * ---------------------
 * Data shape for a named, discoverable point of interest (as opposed to a
 * procedurally-placed anonymous landmark from world/LandmarkGenerator).
 * AbandonedCity/Settlement/Ruins/GasStation/Landmark below are specialized
 * subtypes sharing this shape.
 */
export interface LocationDefinition {
  id: string;
  displayName: string;
  type: "abandoned_city" | "settlement" | "ruins" | "gas_station" | "landmark";
  worldX: number;
  worldZ: number;
  discoveryRadius: number;
  description: string;
}
