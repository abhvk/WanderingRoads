# Gameplay Systems

Most of `src/gameplay/`, `src/npc/`, `src/locations/`, and
`src/resources/` are documented interfaces rather than working
implementations — see each file's header. What IS wired:

- `ResourceSystem` — tracks collected resource counts, emits
  `resource:collected`. Nothing calls `.collect()` yet (no `ResourceNode`
  spawner exists) but the sink is ready.
- `LocationManager` — proximity-based discovery check, emits
  `discovery:made`. Nothing registers `Location` instances yet (no
  `SettlementGenerator`/`LandmarkGenerator` output) but the sink is ready.
- `InteractionSystem` (character/) — generic nearest-interactable-in-range
  tracker. Vehicles register themselves on spawn (see
  `Game.spawnVehicle()`); anything else that should be interactable
  (resource nodes, NPCs, doors) registers the same way.

## Suggested build order for gameplay depth

1. `ResourceSpawner` + a concrete `ResourceNode` — gives `ResourceSystem`
   something to actually collect, using the same Poisson-sampling pattern
   as `VegetationGenerator`.
2. `InventorySystem` — once there's something to put in it.
3. `BuildingGenerator` — unlocks `SettlementGenerator`, which unlocks
   `NPCManager` having somewhere for NPCs to live/work, which unlocks
   `QuestSystem` having quest-givers.
