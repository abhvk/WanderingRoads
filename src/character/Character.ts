import * as THREE from "three";
import type RAPIER from "@dimforge/rapier3d-compat";
import type { PhysicsWorld } from "@/physics/PhysicsWorld";
import type { CharacterDefinition } from "./CharacterDefinition";
import { DEFAULT_GROUPS } from "@/physics/CollisionLayers";
import { MaterialFactory } from "@rendering/MaterialFactory";

/**
 * Character
 * ----------
 * Owns the Rapier capsule rigid body (kinematic-velocity-based, not fully
 * dynamic — locked rotation so the capsule doesn't tip over, matching
 * standard third-person character controller practice) and the placeholder
 * visual mesh. Movement logic lives in TraversalSystem via
 * CharacterController; this class is just the physical+visual body.
 */
export class Character {
  readonly rigidBody: RAPIER.RigidBody;
  readonly collider: RAPIER.Collider;
  readonly mesh: THREE.Group;

  constructor(private readonly physicsWorld: PhysicsWorld, readonly definition: CharacterDefinition, spawnPosition: THREE.Vector3) {
    const RAPIER = physicsWorld.RAPIER;

    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(spawnPosition.x, spawnPosition.y, spawnPosition.z)
      .lockRotations() // capsule characters shouldn't tip over from physics torque
      .setLinearDamping(0.5);
    this.rigidBody = physicsWorld.createRigidBody(bodyDesc);

    const colliderDesc = RAPIER.ColliderDesc.capsule(definition.capsuleHeight / 2 - definition.capsuleRadius, definition.capsuleRadius)
      .setCollisionGroups(DEFAULT_GROUPS.character)
      .setFriction(0.1); // low friction on the capsule itself; movement is velocity-driven, not friction-driven
    this.collider = physicsWorld.createCollider(colliderDesc, this.rigidBody);

    this.mesh = this.buildPlaceholderMesh();
  }

  private buildPlaceholderMesh(): THREE.Group {
    const group = new THREE.Group();
    group.name = "Character[player]";

    const bodyGeo = new THREE.CapsuleGeometry(this.definition.capsuleRadius, this.definition.capsuleHeight - this.definition.capsuleRadius * 2, 4, 8);
    const body = new THREE.Mesh(bodyGeo, MaterialFactory.prop(0xe0a458, 0.7));
    body.castShadow = true;
    group.add(body);

    const headGeo = new THREE.SphereGeometry(this.definition.capsuleRadius * 0.8, 8, 8);
    const head = new THREE.Mesh(headGeo, MaterialFactory.prop(0xf2c9a0, 0.6));
    head.position.y = this.definition.capsuleHeight / 2 + 0.1;
    head.castShadow = true;
    group.add(head);

    return group;
  }

  syncVisuals(): void {
    const t = this.rigidBody.translation();
    this.mesh.position.set(t.x, t.y, t.z);
    // rotation is applied by TraversalMode implementations directly to rigidBody,
    // so mesh rotation just mirrors it (rotations are locked on the body's
    // own physics response, but TraversalModes call setRotation() explicitly).
    const r = this.rigidBody.rotation();
    this.mesh.quaternion.set(r.x, r.y, r.z, r.w);
  }

  setVisible(visible: boolean): void {
    this.mesh.visible = visible;
  }

  dispose(): void {
    this.physicsWorld.removeRigidBody(this.rigidBody);
    this.mesh.parent?.remove(this.mesh);
  }
}
