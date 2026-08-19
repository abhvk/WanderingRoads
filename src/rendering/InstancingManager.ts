import * as THREE from "three";

/**
 * InstancingManager
 * ------------------
 * Groups repeated geometry (rocks, grass clumps, road signs, fence posts)
 * into THREE.InstancedMesh buckets keyed by a caller-supplied id (typically
 * "propType:biome"). VegetationGenerator / PropGenerator should request a
 * bucket here instead of creating individual meshes, which is essential for
 * keeping draw calls low across a large streamed world.
 */
export class InstancingManager {
  private buckets = new Map<string, { mesh: THREE.InstancedMesh; nextIndex: number; capacity: number }>();

  hasBucket(key: string): boolean {
    return this.buckets.has(key);
  }

  /** Creates (or returns existing) instanced bucket for a given key. */
  getOrCreateBucket(key: string, geometry: THREE.BufferGeometry, material: THREE.Material, capacity: number): THREE.InstancedMesh {
    const existing = this.buckets.get(key);
    if (existing) return existing.mesh;

    const mesh = new THREE.InstancedMesh(geometry, material, capacity);
    mesh.count = 0;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.buckets.set(key, { mesh, nextIndex: 0, capacity });
    return mesh;
  }

  /** Appends one instance transform to a bucket. Returns the instance index, or -1 if the bucket is full. */
  addInstance(key: string, matrix: THREE.Matrix4): number {
    const bucket = this.buckets.get(key);
    if (!bucket || bucket.nextIndex >= bucket.capacity) return -1;

    const index = bucket.nextIndex++;
    bucket.mesh.setMatrixAt(index, matrix);
    bucket.mesh.count = bucket.nextIndex;
    bucket.mesh.instanceMatrix.needsUpdate = true;
    return index;
  }

  /** Resets a bucket's instance count to 0 (e.g. when a chunk unloads) without disposing geometry. */
  resetBucket(key: string): void {
    const bucket = this.buckets.get(key);
    if (!bucket) return;
    bucket.nextIndex = 0;
    bucket.mesh.count = 0;
  }

  dispose(): void {
    for (const { mesh } of this.buckets.values()) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    }
    this.buckets.clear();
  }
}
