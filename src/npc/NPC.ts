/**
 * NPC
 * ----
 * RESERVED EXTENSION POINT. Intended composition root mirroring
 * character/Character.ts's shape (physics capsule + mesh) but driven by
 * NPCBehavior/NPCSchedule instead of player input. Depends on
 * CharacterController's TraversalSystem being reusable for NPCs too — it
 * already is, by design (TraversalSystem doesn't assume a player-only
 * InputActionState source; NPCBehavior would synthesize one).
 */
export interface INPC {
  id: string;
  definitionId: string;
}
