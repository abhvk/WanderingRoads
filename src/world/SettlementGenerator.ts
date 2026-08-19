/**
 * SettlementGenerator
 * ---------------------
 * RESERVED EXTENSION POINT.
 *
 * Settlements are clusters of buildings (via BuildingGenerator) around a
 * generated center point, connected to the RoadNetwork so RoadGenerator can
 * route roads between settlements rather than to arbitrary coordinates.
 * Plan: pick settlement center candidates from a low-frequency noise field
 * (similar technique to BiomeManager's biome map, different seed salt —
 * see WorldSeedSalt.Settlements), reject candidates too close to existing
 * settlements, then lay out buildings along a small internal road grid
 * using BuildingGenerator + the biome's building.allowedTypes list.
 */
export interface ISettlementGenerator {
  trySettlementAt(chunkX: number, chunkZ: number, worldSeed: number): { centerX: number; centerZ: number; buildingCount: number } | null;
}
