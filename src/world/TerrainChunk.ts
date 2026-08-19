import * as THREE from "three";
import type RAPIER from "@dimforge/rapier3d-compat";
import type { HeightmapGenerator } from "./HeightmapGenerator";
import type { BiomeManager } from "./BiomeManager";
import type { PhysicsWorld } from "@/physics/PhysicsWorld";
import { DEFAULT_GROUPS } from "@/physics/CollisionLayers";
import { MaterialFactory } from "@rendering/MaterialFactory";

/**
 * TerrainChunk
 * -------------
 * Builds the mesh + heightfield physics collider for ONE chunk. Deliberately
 * chunk-local geometry (not one massive world mesh) so chunks can be
 * streamed in/out independently (see requirement in the master spec:
 * "Do not generate one massive geometry covering the entire world").
 */
export class TerrainChunk {
  readonly mesh: THREE.Mesh;
  private rigidBody: RAPIER.RigidBody | null = null;
  private collider: RAPIER.Collider | null = null;
  private heights: Float32Array;

  constructor(
    readonly chunkX: number,
    readonly chunkZ: number,
    chunkSize: number,
    resolution: number,
    heightmap: HeightmapGenerator,
    biomeManager: BiomeManager
  ) {
    const originX = chunkX * chunkSize;
    const originZ = chunkZ * chunkSize;

    const geometry = new THREE.PlaneGeometry(chunkSize, chunkSize, resolution - 1, resolution - 1);
    geometry.rotateX(-Math.PI / 2);

    const positions = geometry.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(positions.count * 3);
    this.heights = new Float32Array(resolution * resolution);

    const color = new THREE.Color();
    for (let i = 0; i < positions.count; i++) {
      const localX = positions.getX(i);
      const localZ = positions.getZ(i);
      const worldX = originX + localX + chunkSize / 2;
      const worldZ = originZ + localZ + chunkSize / 2;

      const height = heightmap.getHeightAt(worldX, worldZ);
      positions.setY(i, height);
      this.heights[i] = height;

      const biome = biomeManager.getBiomeAt(worldX, worldZ);
      color.set(biome.terrain.color);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometry.computeVertexNormals();

    const material = MaterialFactory.terrain(0xffffff);
    material.vertexColors = true;

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.set(originX + chunkSize / 2, 0, originZ + chunkSize / 2);
    this.mesh.receiveShadow = true;
    this.mesh.castShadow = false;
    this.mesh.name = `TerrainChunk[${chunkX},${chunkZ}]`;
  }

  /** Builds a Rapier heightfield collider matching the visual mesh. Call once, after construction. */
buildPhysics(physicsWorld: PhysicsWorld, chunkSize: number, resolution: number): void {
  const RAPIER = physicsWorld.RAPIER;

  const bodyDesc = RAPIER.RigidBodyDesc.fixed().setTranslation(
    this.mesh.position.x,
    0,
    this.mesh.position.z
  );
  this.rigidBody = physicsWorld.createRigidBody(bodyDesc);

  // DEBUG: verify the heights buffer is intact (not detached WASM memory)
  // before handing it to Rapier.
  console.log(
    `[TerrainChunk ${this.chunkX},${this.chunkZ}] heights check —`,
    "length:", this.heights.length,
    "expected:", resolution * resolution,
    "buffer byteLength:", this.heights.buffer.byteLength,
    "first 5 values:", Array.from(this.heights.slice(0, 5))
  );

  // Rapier's heightfield samples `heights` over a LOCAL grid spanning
  // (-scale.x/2, -scale.z/2) to (+scale.x/2, +scale.z/2), in row-major
  // order: heights[row * ncols + col], row = Z index, col = X index.
  // nrows/ncols are SEGMENT counts (resolution - 1), producing
  // resolution x resolution VERTICES, matching this.heights.length.
  const colliderDesc = RAPIER.ColliderDesc.heightfield(
    resolution - 1, // nrows -> Z segments
    resolution - 1, // ncols -> X segments
    this.heights,
    { x: chunkSize, y: 1.0, z: chunkSize }
  )
    .setCollisionGroups(DEFAULT_GROUPS.terrain)
    .setFriction(0.9);
  // NOTE: no .setTranslation() call here — the heightfield collider is
  // centered on its parent rigid body's transform by default. If a prior
  // version had .setTranslation(0,0,0) that's a no-op, safe either way.

  this.collider = physicsWorld.createCollider(colliderDesc, this.rigidBody);

  console.log("raw handle typeof:", typeof this.collider.handle, "raw value:", this.collider.handle, "constructor:", this.collider.constructor.name);

  // DEBUG: confirm collider registered correctly. Handle should be a
  // small integer (0, 1, 2...) — NOT a value like 3.16e-322, which
  // indicates the browser console is misreading a raw u32/WASM pointer
  // as a float64 (usually a symptom of logging the wrong object, or a
  // stale/duplicate Rapier WASM instance — see npm ls check below if
  // this persists).
  console.log(
    `[TerrainChunk ${this.chunkX},${this.chunkZ}] collider registered —`,
    "handle:", this.collider.handle,
    "parent handle:", this.collider.parent()?.handle,
    "total colliders in world:", physicsWorld.world.colliders.len()
  );
  

  
  // DEBUG: raw raycast straight down through the chunk center, bypassing
  // RaycastSystem entirely, to confirm the collider is queryable.
const testRay = new RAPIER.Ray(
  { x: this.mesh.position.x, y: 200, z: this.mesh.position.z },
  { x: 0, y: -1, z: 0 }
);
  const hit = physicsWorld.world.castRay(testRay, 500, true);
  console.log(
    `[TerrainChunk ${this.chunkX},${this.chunkZ}] raw raycast result:`,
    hit ? { point: testRay.pointAt(hit.timeOfImpact), colliderHandle: hit.collider.handle, toi: hit.timeOfImpact } : "NO HIT"
  );
}

  dispose(physicsWorld?: PhysicsWorld): void {
    this.mesh.geometry.dispose();
    if (physicsWorld && this.rigidBody) {
      physicsWorld.removeRigidBody(this.rigidBody);
    }
  }
}
