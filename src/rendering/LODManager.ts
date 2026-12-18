import * as THREE from "three";

/**
 * LODManager
 * ----------
 * Simple distance-based LOD helper. Systems can register objects with
 * multiple levels; this updates visibility based on camera distance.
 */
export class LODManager {
  private entries: { object: THREE.Object3D; levels: { distance: number; object: THREE.Object3D }[] }[] = [];

  register(object: THREE.Object3D, levels: { distance: number; object: THREE.Object3D }[]): void {
    this.entries.push({ object, levels: levels.sort((a, b) => a.distance - b.distance) });
  }

  update(camera: THREE.Camera): void {
    const camPos = camera.position;
    for (const entry of this.entries) {
      const dist = camPos.distanceTo(entry.object.position);
      let active: THREE.Object3D | null = null;
      for (const level of entry.levels) {
        if (dist <= level.distance) {
          active = level.object;
          break;
        }
      }
      // Fallback to last (lowest detail)
      if (!active && entry.levels.length) {
        active = entry.levels[entry.levels.length - 1].object;
      }
      for (const level of entry.levels) {
        level.object.visible = level.object === active;
      }
    }
  }

  clear(): void {
    this.entries.length = 0;
  }
}
