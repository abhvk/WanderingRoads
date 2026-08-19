# Architecture

## Core principle

Game.ts orchestrates; it does not implement. Every gameplay concern
(terrain, vehicles, characters, UI, audio) is its own module with a narrow
public API, composed together in `Game.ts`'s `init()` and per-frame
`onFrame()`/`onFixedStep()` methods.

## Communication pattern

Systems talk to each other through `core/EventBus.ts`, typed against
`types/GameTypes.ts`'s `GameEventMap`. A system should almost never import
another system's concrete class just to read its internal state — it emits
or listens for an event instead. Example: `FuelSystem` emits
`vehicle:fuelChanged`; `HUD` listens for it. Neither knows the other
exists.

Exceptions: tightly-coupled composition roots (e.g. `Vehicle` owning its
own `VehiclePhysics`/`FuelSystem`/`VehicleDamage`) directly hold references
to their own sub-parts — that's composition, not the cross-system coupling
the EventBus pattern is meant to avoid.

## Data-driven, not hard-coded

Biomes (`data/BiomeData.ts`), vehicles (`data/VehicleData.ts`), and
building modules are data objects consumed by generic generator code — see
`BiomeManager`/`HeightmapGenerator` reading `BiomeDefinition` fields rather
than branching on biome id, and `VehiclePhysics` reading `VehicleDefinition`
fields rather than having a separate physics class per vehicle type.

## Traversal system (stairs/ladders/future movement types)

```
CharacterController
       │
       ↓
TraversalSystem
       │
       ├── GroundTraversal
       ├── StairTraversal
       └── LadderTraversal
```

Each mode is a `TraversalMode` implementation (`enter`/`update`/`exit`).
`TraversalSystem` holds the current mode and swaps it based on proximity to
registered `StairDefinition`/`LadderDefinition` markers. Adding elevators,
ziplines, climbing, slopes, vaulting, or swimming means adding a new
`TraversalMode` class and a `registerX()` method on `TraversalSystem` —
`CharacterController` never changes.

## World streaming

`ChunkManager` loads/unloads chunks in a radius around the player based on
`GameConfig.world.viewDistanceChunks`/`unloadDistanceChunks`. Chunk
generation is currently synchronous on the main thread (see
`world/WorldStreaming.ts` for the documented plan to move it to a Web
Worker once generation cost grows).

## Vehicle physics

Raycast-per-wheel suspension on a single box-collider chassis (see
`vehicles/VehiclePhysics.ts`'s doc comment for the full rationale) rather
than Rapier's built-in vehicle controller — deliberately arcade-weighted
for fun/stability/performance over simulation fidelity, per the project's
stated goals.

## Extending this codebase

Look for files whose header comment starts with **"RESERVED EXTENSION
POINT"** — each one documents exactly what to build and how it plugs into
the existing architecture, so the next system to implement is always
discoverable by grep:

```bash
grep -rl "RESERVED EXTENSION POINT" src/
```
