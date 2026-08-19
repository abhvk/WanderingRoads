/**
 * BuildingGenerator
 * -------------------
 * RESERVED EXTENSION POINT — documented interface, not yet implemented.
 *
 * Per the master spec, buildings must assemble from reusable modules
 * (Foundation/Wall/Window/Door/Roof/Balcony/Sign/Decoration/Damage/Prop/
 * Stairs/Ladder/Floor/Landing) so a small module library produces hundreds
 * of variations, and multi-floor buildings must expose a navigable
 * floor/traversal graph (see BuildingDefinition.floors +
 * verticalAccessToNextFloor) that TraversalSystem's StairTraversal /
 * LadderTraversal consume.
 *
 * Implementation plan when this is built out:
 *   1. Given a BuildingDefinition (width/depth/floor count from
 *      BiomeDefinition.building.allowedTypes + a chosen BuildingStyle),
 *      assemble a THREE.Group per floor from cached module geometries
 *      (see MaterialFactory / a future BuildingModuleLibrary).
 *   2. For each floor transition, instantiate either a StairModule or
 *      LadderModule and register its entry/exit markers with
 *      TraversalSystem (STAIR_ENTRY / STAIR_EXIT / LADDER_ENTRY /
 *      LADDER_TOP / LADDER_BOTTOM, matching the metadata contract used for
 *      imported GLB buildings too).
 *   3. Build a simplified box collider per floor slab (not per module) for
 *      Rapier, per the "avoid unnecessarily complex collision meshes"
 *      requirement, and step-up-friendly stair collision (see
 *      StairTraversal.ts).
 *   4. Register the finished building + its floor graph in
 *      ChunkObjectRegistry so NPCManager / QuestSystem can reason about it.
 */
import type { BuildingDefinition } from "./BuildingDefinition";

export interface IBuildingGenerator {
  generate(definition: BuildingDefinition, worldX: number, worldZ: number, seed: number): {
    root: import("three").Group;
    floorGraph: { floorIndex: number; verticalAccessId?: string }[];
  };
}
