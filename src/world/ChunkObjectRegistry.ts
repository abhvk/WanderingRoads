import type { ChunkCoord } from "@types/GameTypes";

/**
 * ChunkObjectRegistry
 * ---------------------
 * Lightweight lookup from chunk coordinate -> ids of gameplay-relevant
 * objects placed there (buildings, resource nodes, landmarks, NPC spawn
 * points). Kept separate from the THREE.Object3D scene graph so gameplay
 * systems (QuestSystem, DiscoverySystem, NPCManager) can query "what's in
 * this chunk" without walking the render graph.
 */
export interface RegisteredObject {
  id: string;
  type: string; // e.g. "building:house", "resource:ore", "landmark:radio_tower"
  worldX: number;
  worldZ: number;
}

export class ChunkObjectRegistry {
  private byChunk = new Map<string, RegisteredObject[]>();
  private byId = new Map<string, RegisteredObject>();

  private key(coord: ChunkCoord): string {
    return `${coord.x},${coord.z}`;
  }

  register(coord: ChunkCoord, object: RegisteredObject): void {
    const key = this.key(coord);
    if (!this.byChunk.has(key)) this.byChunk.set(key, []);
    this.byChunk.get(key)!.push(object);
    this.byId.set(object.id, object);
  }

  unregisterChunk(coord: ChunkCoord): void {
    const key = this.key(coord);
    const objects = this.byChunk.get(key);
    if (objects) {
      for (const obj of objects) this.byId.delete(obj.id);
    }
    this.byChunk.delete(key);
  }

  getObjectsInChunk(coord: ChunkCoord): RegisteredObject[] {
    return this.byChunk.get(this.key(coord)) ?? [];
  }

  getById(id: string): RegisteredObject | undefined {
    return this.byId.get(id);
  }

  getByType(type: string): RegisteredObject[] {
    return Array.from(this.byId.values()).filter((o) => o.type === type);
  }
}
