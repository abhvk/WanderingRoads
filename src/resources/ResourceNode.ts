/**
 * ResourceNode
 * -------------
 * RESERVED EXTENSION POINT.
 *
 * Intended to be a world-placed, collectible instance of a
 * ResourceDefinition — spawned by ResourceSpawner using biome data
 * (BiomeDefinition.resources.types) and registered as an InteractionSystem
 * source (see character/InteractionSystem.ts) so walking up and pressing
 * interact collects it, emitting "resource:collected".
 */
export interface IResourceNode {
  id: string;
  definitionId: string;
  worldPosition: { x: number; y: number; z: number };
  collect(): void;
}
