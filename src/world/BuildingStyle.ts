/**
 * BuildingStyle
 * --------------
 * Data shape for a reusable material/color/prop palette applied to a
 * BuildingDefinition, keyed by biome or settlement identity (e.g. desert
 * settlements get sun-bleached wood + corrugated metal; abandoned-city
 * buildings get weathered concrete + rust). Populate entries in
 * public/data/buildings/styles/*.json as art direction solidifies.
 */
export interface BuildingStyle {
  id: string;
  wallColor: number;
  roofColor: number;
  trimColor: number;
  glassTint: number;
  weathering: number; // 0..1, drives procedural damage/dirt intensity
}
