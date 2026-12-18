import * as THREE from "three";

/**
 * InstancingManager
 * -----------------
 * Placeholder for future instanced mesh batches (vegetation, debris, etc).
 * Currently a no-op shell so Game.ts can construct it.
 */
export class InstancingManager {
  private batches = new Map<string, THREE.InstancedMesh>();

  getOrCreate(_key: string, _geometry: THREE.BufferGeometry, _material: THREE.Material, _capacity: number): THREE.InstancedMesh {
    // Full implementation later
    throw new Error("InstancingManager.getOrCreate not yet implemented");
  }

  update(): void {
    // no-op for now
  }

  dispose(): void {
    for (const mesh of this.batches.values()) {
      mesh.geometry.dispose();
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
    this.batches.clear();
  }
}
