/**
 * NPCDefinition
 * --------------
 * Data shape for an NPC archetype. Spawning frequency comes from
 * BiomeDefinition.npc.probability (data-driven, matching the biome
 * architecture pattern used throughout world/).
 */
export interface NPCDefinition {
  id: string;
  displayName: string;
  walkSpeed: number;
  dialogueTreeId: string | null;
  modelUrl: string | null;
}
