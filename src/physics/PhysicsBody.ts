import * as THREE from "three";
import type RAPIER from "@dimforge/rapier3d-compat";

/**
 * PhysicsBody
 * ------------
 * Couples a Rapier RigidBody to the THREE.Object3D it visually represents,
 * and syncs transforms each frame. Used by any system that needs a simple
 * "physics-driven mesh" (props, resource nodes, ragdoll-free dynamic
 * objects) without hand-rolling the sync logic. Vehicles use their own
 * VehiclePhysics for more specialized handling but can still use this for
 * simple attached parts.
 */
export class PhysicsBody {
  constructor(
    readonly rigidBody: RAPIER.RigidBody,
    readonly collider: RAPIER.Collider,
    readonly mesh: THREE.Object3D
  ) {}

  /** Copies the rigid body's transform onto the visual mesh. Call after each physics step. */
  syncMeshToBody(): void {
    const t = this.rigidBody.translation();
    const r = this.rigidBody.rotation();
    this.mesh.position.set(t.x, t.y, t.z);
    this.mesh.quaternion.set(r.x, r.y, r.z, r.w);
  }

  /** Copies the mesh's transform onto the body (for kinematic bodies driven visually). */
  syncBodyToMesh(): void {
    const p = this.mesh.position;
    const q = this.mesh.quaternion;
    this.rigidBody.setTranslation({ x: p.x, y: p.y, z: p.z }, true);
    this.rigidBody.setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }, true);
  }
}
