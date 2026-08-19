# Modding / Content Extension Notes

This isn't a mod-loader system (no sandboxed plugin runtime) — it's notes
on how to add content to the base game without touching engine code.

## Add a vehicle
Edit `src/data/VehicleData.ts`. See `docs/VEHICLES.md`.

## Add a biome
Edit `src/data/BiomeData.ts` + `BiomeManager.biomeOrder`. See
`docs/WORLD_GENERATION.md`.

## Add a building type
Not yet possible end-to-end — `BuildingGenerator` is a documented interface,
not an implementation (see its file header in `src/world/`). Once built,
this section should document the module-library JSON format for adding new
wall/roof/door variants.

## Data files vs. TypeScript modules

`BiomeData.ts` and `VehicleData.ts` currently ship as typed TS modules
rather than JSON for compile-time safety during early development. The
`public/data/{biomes,vehicles}/` directories exist and `DataLoader.ts` has
stub loader methods pointed at them — migrate the tables there once content
volume justifies it (see `data/DataLoader.ts`'s header comment).
