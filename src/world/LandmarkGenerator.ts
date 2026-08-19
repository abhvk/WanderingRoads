/**
 * LandmarkGenerator
 * -------------------
 * RESERVED EXTENSION POINT.
 *
 * Landmarks are rare, hand-curated-feeling points of interest (radio
 * towers, crashed vehicles, giant rock formations, roadside monuments)
 * placed using BiomeDefinition.landmark.probability, spaced far apart via a
 * coarse per-chunk-cluster check (not full Poisson — landmarks should feel
 * rare, not evenly distributed). Each landmark should register itself with
 * ChunkObjectRegistry as type "landmark:<id>" and emit a "discovery:made"
 * EventBus event the first time the player gets within range, which
 * DiscoverySystem (gameplay/) listens for.
 */
export interface ILandmarkGenerator {
  tryGenerateForChunk(chunkX: number, chunkZ: number, chunkSize: number, worldSeed: number): { id: string; worldX: number; worldZ: number } | null;
}
