/**
 * NPCManager
 * -----------
 * RESERVED EXTENSION POINT. Intended to own the pool of active NPC
 * instances (spawned/despawned as chunks load/unload, similar to
 * ChunkManager's vegetation handling), driving NPCController.update() for
 * each and querying NPCSchedule for what each NPC should currently be
 * doing (idle at home, walking to work, etc).
 */
export interface INPCManager {
  update(deltaSeconds: number): void;
}
