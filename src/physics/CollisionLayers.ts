/**
 * CollisionLayers
 * -----------------
 * Bitmask groups for Rapier's collision-group filtering (membership << 16 |
 * filter). Keeping these centralized avoids magic numbers scattered across
 * Vehicle/Character/World collider setup.
 */
export const CollisionLayer = {
  Terrain: 1 << 0,
  Road: 1 << 1,
  Building: 1 << 2,
  Vehicle: 1 << 3,
  Character: 1 << 4,
  Prop: 1 << 5,
  Trigger: 1 << 6,
  Resource: 1 << 7
} as const;

export type CollisionLayerName = keyof typeof CollisionLayer;

/** Packs a (membership, filter) pair into Rapier's u32 interaction-group format. */
export function makeInteractionGroups(membership: number, filter: number): number {
  return ((membership & 0xffff) << 16) | (filter & 0xffff);
}

export const DEFAULT_GROUPS = {
  terrain: makeInteractionGroups(CollisionLayer.Terrain, 0xffff),
  vehicle: makeInteractionGroups(CollisionLayer.Vehicle, CollisionLayer.Terrain | CollisionLayer.Road | CollisionLayer.Building | CollisionLayer.Prop | CollisionLayer.Vehicle),
  character: makeInteractionGroups(
    CollisionLayer.Character,
    CollisionLayer.Terrain | CollisionLayer.Road | CollisionLayer.Building | CollisionLayer.Prop | CollisionLayer.Trigger | CollisionLayer.Resource
  ),
  trigger: makeInteractionGroups(CollisionLayer.Trigger, CollisionLayer.Character)
};
