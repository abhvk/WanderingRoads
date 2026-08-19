# World Generation

## Determinism

Every generator derives its randomness from `WorldSeed` +
`SeededRandom.deriveSeed(worldSeed, chunkX, chunkZ, ...)`. Never call
`Math.random()` in generation code — the same seed must always produce the
same world.

## Layers

1. **Biome map** (`BiomeManager`) — a dedicated low-frequency noise field
   (independent from terrain height noise) assigns a biome per world
   position, with `getBlendedBiomesAt` providing smooth transitions.
2. **Heightmap** (`HeightmapGenerator`) — blends `BiomeDefinition.terrain`
   parameters (base height, variation, roughness, ridgedness) from the two
   nearest biomes, then layers fbm + ridged noise + fine detail.
3. **Terrain chunk** (`TerrainChunk`) — samples the heightmap at a
   per-chunk vertex grid, builds a `THREE.PlaneGeometry` + Rapier
   heightfield collider. One mesh per chunk, never one mesh for the whole
   world.
4. **Vegetation** (`VegetationGenerator`) — Poisson-disc-sampled per chunk,
   placed into shared `InstancedMesh` buckets via `InstancingManager` to
   keep draw calls flat regardless of world size.
5. **Roads** (`RoadGenerator`) — terrain-following polylines between two
   anchor points, steering with a max-turn-angle clamp so roads don't
   produce unrealistically sharp corners.

## Adding a biome

Add an entry to `BIOME_DEFINITIONS` in `data/BiomeData.ts` matching the
`BiomeDefinition` shape in `world/BiomeDefinition.ts`, and add its id to
`BiomeManager`'s `biomeOrder` array. No other code changes required —
terrain, fog, vegetation density, and building probability all read from
the new entry automatically.

## Not yet implemented

`BuildingGenerator`, `PropGenerator`, `LandmarkGenerator`,
`SettlementGenerator` are documented interfaces in `src/world/` — see each
file's "RESERVED EXTENSION POINT" header for the concrete implementation
plan.
