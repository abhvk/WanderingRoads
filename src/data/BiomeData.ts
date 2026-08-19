import type { BiomeDefinition } from "@world/BiomeDefinition";

/**
 * BIOME_DEFINITIONS
 * -------------------
 * Initial data-driven biome table. Long-term this should move to
 * public/data/biomes/*.json and be loaded via DataLoader so designers can
 * tune biomes without touching TypeScript — the shape is already JSON-safe.
 * Kept as a typed TS module for now for compile-time safety during early
 * development.
 */
export const BIOME_DEFINITIONS: Record<string, BiomeDefinition> = {
  desert: {
    id: "desert",
    displayName: "Desert",
    terrain: { baseHeight: 4, heightVariation: 10, roughness: 0.7, ridgedness: 0.1, color: 0xd9b877 },
    vegetation: { density: 4, minSpacing: 14, types: ["cactus", "dry_shrub"] },
    rocks: { density: 6, minSpacing: 10, },
    road: { density: 0.8 },
    building: { probability: 0.05, allowedTypes: ["gas_station", "house"] },
    weather: { probabilities: { clear: 0.7, dust_storm: 0.2, wind: 0.1 } },
    fog: { color: 0xe8d3a0, near: 80, far: 500 },
    ambientColor: 0xf0c98a,
    landmark: { probability: 0.02 },
    resources: { types: ["scrap_metal", "cactus_fiber"] },
    npc: { probability: 0.01 }
  } as BiomeDefinition,

  canyon: {
    id: "canyon",
    displayName: "Canyon",
    terrain: { baseHeight: 10, heightVariation: 45, roughness: 1.4, ridgedness: 0.85, color: 0xb56a4a },
    vegetation: { density: 1.5, minSpacing: 18, types: ["dry_shrub"] },
    rocks: { density: 12, minSpacing: 8 },
    road: { density: 0.5 },
    building: { probability: 0.01, allowedTypes: ["ruins"] },
    weather: { probabilities: { clear: 0.85, wind: 0.15 } },
    fog: { color: 0xd88f6b, near: 60, far: 420 },
    ambientColor: 0xd9895f,
    landmark: { probability: 0.05 },
    resources: { types: ["ore", "scrap_metal"] },
    npc: { probability: 0 }
  } as BiomeDefinition,

  forest: {
    id: "forest",
    displayName: "Forest",
    terrain: { baseHeight: 6, heightVariation: 16, roughness: 0.9, ridgedness: 0.2, color: 0x5c7a4a },
    vegetation: { density: 22, minSpacing: 6, types: ["pine_tree", "bush", "fern"] },
    rocks: { density: 3, minSpacing: 12 },
    road: { density: 0.6 },
    building: { probability: 0.04, allowedTypes: ["house", "workshop"] },
    weather: { probabilities: { clear: 0.5, overcast: 0.3, rain: 0.2 } },
    fog: { color: 0x8fae7c, near: 40, far: 260 },
    ambientColor: 0x9cc98a,
    landmark: { probability: 0.03 },
    resources: { types: ["wood", "herbs"] },
    npc: { probability: 0.02 }
  } as BiomeDefinition,

  salt_flats: {
    id: "salt_flats",
    displayName: "Salt Flats",
    terrain: { baseHeight: 1, heightVariation: 1.5, roughness: 0.15, ridgedness: 0, color: 0xf2f0e6 },
    vegetation: { density: 0.2, minSpacing: 30, types: [] },
    rocks: { density: 0.5, minSpacing: 30 },
    road: { density: 1.0 },
    building: { probability: 0.005, allowedTypes: ["landmark"] },
    weather: { probabilities: { clear: 0.9, wind: 0.1 } },
    fog: { color: 0xffffff, near: 120, far: 700 },
    ambientColor: 0xffffff,
    landmark: { probability: 0.04 },
    resources: { types: ["salt"] },
    npc: { probability: 0 }
  } as BiomeDefinition,

  mountains: {
    id: "mountains",
    displayName: "Mountains",
    terrain: { baseHeight: 20, heightVariation: 90, roughness: 1.6, ridgedness: 0.7, color: 0x8a8f8c },
    vegetation: { density: 3, minSpacing: 16, types: ["pine_tree"] },
    rocks: { density: 16, minSpacing: 9 },
    road: { density: 0.35 },
    building: { probability: 0.01, allowedTypes: ["cabin"] },
    weather: { probabilities: { clear: 0.55, overcast: 0.25, snow: 0.2 } },
    fog: { color: 0xb9c4d1, near: 50, far: 380 },
    ambientColor: 0xaebccf,
    landmark: { probability: 0.06 },
    resources: { types: ["ore", "wood"] },
    npc: { probability: 0.005 }
  } as BiomeDefinition,

  abandoned_city: {
    id: "abandoned_city",
    displayName: "Abandoned City",
    terrain: { baseHeight: 3, heightVariation: 3, roughness: 0.3, ridgedness: 0, color: 0x6b6a63 },
    vegetation: { density: 8, minSpacing: 8, types: ["overgrowth", "dry_shrub"] },
    rocks: { density: 1, minSpacing: 20 },
    road: { density: 1.0 },
    building: { probability: 0.55, allowedTypes: ["tower", "warehouse", "shop", "industrial", "ruins"] },
    weather: { probabilities: { clear: 0.6, overcast: 0.3, dust_storm: 0.1 } },
    fog: { color: 0x7a7870, near: 30, far: 220 },
    ambientColor: 0x8b897f,
    landmark: { probability: 0.08 },
    resources: { types: ["scrap_metal", "electronics"] },
    npc: { probability: 0.015 }
  } as BiomeDefinition,

  settlement: {
    id: "settlement",
    displayName: "Settlement",
    terrain: { baseHeight: 5, heightVariation: 5, roughness: 0.4, ridgedness: 0, color: 0x9c8a5f },
    vegetation: { density: 6, minSpacing: 10, types: ["bush", "dry_shrub"] },
    rocks: { density: 1, minSpacing: 20 },
    road: { density: 1.0 },
    building: { probability: 0.4, allowedTypes: ["house", "shop", "garage", "workshop"] },
    weather: { probabilities: { clear: 0.75, overcast: 0.2, rain: 0.05 } },
    fog: { color: 0xe0d0a0, near: 70, far: 450 },
    ambientColor: 0xead9ab,
    landmark: { probability: 0.01 },
    resources: { types: ["scrap_metal", "food"] },
    npc: { probability: 0.08 }
  } as BiomeDefinition
};
