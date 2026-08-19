/**
 * PropGenerator
 * --------------
 * RESERVED EXTENSION POINT.
 *
 * Sibling to VegetationGenerator (see VegetationGenerator.ts for the
 * working reference implementation of the pattern this should follow):
 * Poisson-sampled placement + InstancingManager buckets, but for non-living
 * scatter (rocks, road signs, fences, debris, barrels). Biome density comes
 * from BiomeDefinition.rocks for rock-type props; general props should get
 * their own BiomeDefinition field when needed, following the same
 * { density, minSpacing, types } shape.
 */
export interface IPropGenerator {
  generateForChunk(chunkX: number, chunkZ: number, chunkSize: number, worldSeed: number): string[];
}
