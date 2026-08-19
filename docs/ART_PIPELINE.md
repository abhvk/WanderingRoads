# Art Pipeline

## Current state: placeholder geometry everywhere

No GLB/GLTF models exist yet. `Vehicle.buildPlaceholderMesh()` and
`Character.buildPlaceholderMesh()` build simple box/capsule/cylinder
geometry so the game is playable and testable before any art exists — per
the master spec's requirement to avoid copyrighted or placeholder-only
"fake" implementations while still keeping every system genuinely
functional.

## Swapping in real models

1. Drop `.glb` files into the matching `public/assets/models/` subfolder
   (`vehicles/`, `characters/`, `buildings/`, `environment/`, `props/`).
2. Load via `AssetManager.instantiateGLTF(url)` (already handles GLTF +
   Draco decompression + per-instance cloning).
3. Replace the placeholder-mesh-building method with a call into
   `AssetManager`, keyed by `VehicleDefinition.modelUrl` /
   `CharacterDefinition.modelUrl` (both fields already exist and are
   currently `null`).
4. For buildings needing stair/ladder metadata, name empty nodes in the
   GLB using the `TraversalMarkers.ts` naming convention
   (`STAIR_ENTRY_<id>`, `LADDER_ENTRY_<id>`, etc.) — `scanForMarkers()`
   already knows how to find them.

## Visual direction

Flat-shaded, low-poly, warm-toned — see `rendering/MaterialFactory.ts` for
the shared material palette every system should pull from rather than
constructing ad-hoc `MeshStandardMaterial`s. Reference direction: Slow
Roads' driving feel + Caravan SandWitch's stylized environmental
presentation + low-poly anime character aesthetic. No copyrighted assets,
textures, or models — original or licensed-for-use content only.
