import * as THREE from "three";

/**
 * LODManager
 * -----------
 * Tracks THREE.LOD instances (used by BuildingGenerator/PropGenerator for
 * distant low-poly swaps) and updates them once per frame based on camera
 * position, rather than relying on each individual LOD object doing its own
 * distance check redundantly.
 */
export class LODManager {
  private lods = new Set<THREE.LOD>();

  register(lod: THREE.LOD): void {
    this.lods.add(lod);
  }

  unregister(lod: THREE.LOD): void {
    this.lods.delete(lod);
  }

  update(camera: THREE.Camera): void {
    for (const lod of this.lods) {
      lod.update(camera);
    }
  }

  clear(): void {
    this.lods.clear();
  }
}
