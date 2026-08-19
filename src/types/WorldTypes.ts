/**
 * WorldTypes
 * -----------
 * Shared type re-exports for the world/ domain, so consumers outside
 * world/ (e.g. ui/MapUI.ts once implemented) can import world-shape types
 * without reaching into individual world/ files directly.
 */
export type { BiomeDefinition, BiomeId } from "@world/BiomeDefinition";
export type { RoadPoint, RoadSegment, RoadNode } from "@world/RoadNetwork";
export type { BuildingDefinition, BuildingType } from "@world/BuildingDefinition";
