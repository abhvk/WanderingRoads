# Performance Notes

## What's already optimized

- **Instanced vegetation**: `InstancingManager` batches repeated geometry
  (trees, rocks) into `THREE.InstancedMesh` buckets so draw calls stay flat
  regardless of world size — see `VegetationGenerator`.
- **Chunk-local terrain**: one mesh per chunk, not one mesh for the whole
  world, so unloading distant terrain is cheap and geometry stays small
  enough to rebuild per-chunk without hitching badly.
- **Simple collision shapes**: vehicles/characters use box/capsule
  colliders, not per-mesh triangle colliders — see the note in
  `VehiclePhysics.ts`.
- **Fixed-timestep decoupling**: `GameLoop` separates physics (fixed) from
  rendering (variable), so frame-rate hiccups don't destabilize the physics
  simulation.

## Known future bottleneck: synchronous chunk generation

`ChunkManager.loadChunk()` runs terrain + vegetation generation on the main
thread. Fine today; will cause hitches once buildings/roads/denser
vegetation are added. See `world/WorldStreaming.ts` for the documented
Web Worker migration plan — the `ChunkManager` public API is deliberately
already shaped so that migration won't require changing callers.

## Not yet addressed

- No LOD swapping is actually wired up yet (`LODManager` exists and is
  updated every frame, but nothing registers a `THREE.LOD` with it).
- No frustum culling beyond what Three.js does automatically per-object.
- No object pooling in use yet (`utils/ObjectPool.ts` exists, unused) —
  revisit once particle effects (`environment/Rain.ts` etc.) are built.
