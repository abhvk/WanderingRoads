/**
 * BiomeDefinition
 * ----------------
 * Pure data shape describing a biome. TerrainGenerator, RoadGenerator,
 * BuildingGenerator, VegetationGenerator, and WeatherSystem all read from
 * this instead of having biome-specific branches baked into their logic —
 * per the architecture requirement, biome logic must NOT be hard-coded
 * inside TerrainGenerator.
 *
 * New biomes are added by appending an entry to BIOME_DEFINITIONS in
 * BiomeData.ts (or, eventually, loading from public/data/biomes/*.json via
 * DataLoader) — no code changes required elsewhere.
 */
export type BiomeId = "desert" | "canyon" | "forest" | "salt_flats" | "mountains" | "abandoned_city" | "settlement";

export interface BiomeDefinition {
  id: BiomeId;
  displayName: string;

  terrain: {
    baseHeight: number;
    heightVariation: number;
    /** noise frequency multiplier; higher = more jagged */
    roughness: number;
    /** 0 = smooth rolling, 1 = fully ridged (canyons/mountains) */
    ridgedness: number;
    color: number; // hex
  };

  vegetation: {
    density: number; // points per 100x100 units, roughly
    minSpacing: number;
    types: string[]; // prop ids resolved by PropGenerator/VegetationGenerator
  };

  rocks: {
    density: number;
    minSpacing: number;
  };

  road: {
    density: number; // relative likelihood a road segment passes through
  };

  building: {
    probability: number; // 0..1 chance per eligible site
    allowedTypes: string[];
  };

  weather: {
    /** probability weights for weather types available in this biome */
    probabilities: Record<string, number>;
  };

  fog: {
    color: number;
    near: number;
    far: number;
  };

  ambientColor: number;

  landmark: {
    probability: number;
  };

  resources: {
    types: string[];
  };

  npc: {
    probability: number;
  };
}
