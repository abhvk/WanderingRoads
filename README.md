# Wandering Roads

A stylized 3D open-world exploration/driving game for the browser. Slow,
relaxing long-distance driving through procedurally generated deserts,
canyons, forests, salt flats, mountains, and abandoned cities — combined
with on-foot exploration, resource collection, vehicle upgrades, and a
day/night cycle.

Built with **TypeScript + Three.js + Rapier physics + Vite**.

This repository is the **architectural foundation**, not a finished game.
It's built to be extended for months/years without rewriting the core
systems — see `docs/ARCHITECTURE.md`.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
```

```bash
npm run build      # type-checks + production build to dist/
npm run typecheck  # type-check only, no build
```

> **Note on how this was built:** this project was generated in a sandboxed
> environment without access to the npm registry, so dependencies were
> hand-specified in `package.json` but never installed, and the build was
> never run end-to-end. Run `npm install && npm run typecheck` first — it's
> likely you'll hit a handful of small type errors (a missing type import,
> a minor Rapier API signature mismatch) that are quick to fix but
> impossible to catch without a real TypeScript compiler pass. Check them
> against the installed `@dimforge/rapier3d-compat` and `three` type
> definitions if anything doesn't line up.

## Controls (desktop)

| Action | Key |
|---|---|
| Move | WASD / Arrow keys |
| Look | Mouse (click canvas to lock pointer) |
| Jump | Space |
| Interact | E |
| Enter/exit vehicle | F |
| Handbrake | Shift |
| Pause | Esc |

Gamepad and touch (mobile) input are also wired in — see `src/input/`.

## What's implemented right now

- **Core loop**: fixed-timestep physics + variable-rate rendering, typed
  EventBus, dependency-injection ServiceContainer, day/night TimeSystem.
- **Rendering**: layered scene graph, stylized gradient sky, dynamic
  sun/fog tied to time of day, low-poly `MaterialFactory`.
- **Physics**: Rapier-backed `PhysicsWorld`, collision layers, raycasting,
  sensor/trigger volumes.
- **World**: seeded deterministic procedural terrain (chunk-streamed
  around the player, not one giant mesh), 7 data-driven biomes with smooth
  blending, a working `VegetationGenerator` (instanced scatter), a
  terrain-following `RoadGenerator`.
- **Vehicles**: shared raycast-wheel arcade physics model driving 4 vehicle
  types (Car, Motorcycle, Truck, Caravan) from *data*, not duplicated
  physics code. Fuel, damage, upgrades, and a caravan hitch/tow system are
  all wired.
- **Character**: third-person on-foot controller with a real
  **TraversalSystem** — Ground/Stairs/Ladder as swappable strategy classes,
  ready for Elevator/Zipline/Climb/Slope/Vault/Swim later without touching
  `CharacterController`.
- **UI**: HUD (speed/fuel/clock/toasts), pause menu, interaction prompts —
  all driven by EventBus, never reaching into game objects directly.
- **Save/Load**: versioned JSON save data via `localStorage`.

## What's a documented stub, not a real implementation

Per the project's own ground rules, empty files were avoided — anything not
yet built is either a small working slice or a file with a real interface
plus a comment explaining exactly what to build and how it plugs in. Look
for **"RESERVED EXTENSION POINT"** in file headers. Notably:

- `BuildingGenerator`, `PropGenerator`, `LandmarkGenerator`,
  `SettlementGenerator` — the module/floor-graph architecture is designed
  (see `BuildingDefinition.ts`, and `TraversalSystem`'s stair/ladder
  registration API is ready for buildings to call into), but the actual
  mesh assembly isn't written yet.
- `NPCManager` and everything under `npc/` — designed to reuse
  `TraversalSystem` for NPC movement, not implemented.
- `QuestSystem`, `MissionSystem`, `InventorySystem` — data shapes and
  EventBus events are reserved; not implemented.
- `WeatherSystem`, `PostProcessing`, `PhotoMode`, `RadioSystem` — same
  pattern.

## Project structure

The `src/` tree mirrors the target filesystem directory-for-directory —
`core/`, `rendering/`, `world/`, `vehicles/`, `character/`, `npc/`,
`gameplay/`, `locations/`, `resources/`, `environment/`, `audio/`,
`photo/`, `ui/`, `input/`, `physics/`, `data/`, `save/`, `debug/`,
`utils/`, `types/`.

## Next milestones (suggested order)

1. Fix any compile errors from an actual `npm install` + `npm run typecheck`.
2. `BuildingGenerator` — the modular building assembly + floor graph, since
   `TraversalSystem` is already waiting for stairs/ladders to register.
3. `WeatherSystem` + `NPCManager` — both have their data shapes and biome
   probabilities ready to consume.
4. Swap `AssetManager`-loaded GLB models in for the placeholder box/capsule
   geometry once real art exists.
