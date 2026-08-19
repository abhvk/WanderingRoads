import * as THREE from "three";
import type RAPIER from "@dimforge/rapier3d-compat";
import type { PhysicsWorld } from "@/physics/PhysicsWorld";
import type { VehicleDefinition } from "./VehicleDefinition";
import { DEFAULT_GROUPS } from "@/physics/CollisionLayers";

/**
 * VehiclePhysics
 * ---------------
 * Practical arcade-style driving model: one dynamic rigid body for the
 * chassis (a simple box collider — per the spec's "avoid unnecessarily
 * complex collision meshes" guidance) plus a raycast per wheel for
 * suspension/ground-contact, rather than Rapier's built-in (and much
 * heavier / harder to tune) vehicle joint controller. This prioritizes fun,
 * stability, and performance over simulation fidelity, matching the spec.
 *
 * Each frame:
 *   1. Cast a ray down from each wheel's chassis-local position.
 *   2. If it hits within suspension.restLength, apply a spring+damper force
 *      at that point (this both suspends the chassis and provides ground
 *      contact for traction).
 *   3. Apply forward/brake force along the chassis forward vector at driven
 *      wheels, and a lateral "grip" impulse that cancels sideways sliding
 *      velocity at each grounded wheel (this is what makes the car corner
 *      instead of sliding like a hovercraft, and what handbrake drift
 *      exploits by reducing that grip).
 */
export interface WheelRuntimeState {
  isGrounded: boolean;
  compression: number; // 0..1
  steerAngle: number;
  contactPoint: THREE.Vector3 | null;
}

export class VehiclePhysics {
  readonly rigidBody: RAPIER.RigidBody;
  readonly collider: RAPIER.Collider;
  readonly wheelStates: WheelRuntimeState[];

  private currentSteerAngle = 0;
  private currentSpeedMps = 0;

  constructor(private readonly physicsWorld: PhysicsWorld, readonly definition: VehicleDefinition, spawnPosition: THREE.Vector3) {
    const RAPIER = physicsWorld.RAPIER;

    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(spawnPosition.x, spawnPosition.y, spawnPosition.z)
      .setLinearDamping(0.3)
      .setAngularDamping(1.2);
    this.rigidBody = physicsWorld.createRigidBody(bodyDesc);
    this.rigidBody.setAdditionalMassProperties(
      definition.mass,
      { x: definition.centerOfMassOffset.x, y: definition.centerOfMassOffset.y, z: definition.centerOfMassOffset.z },
      { x: 1, y: 1, z: 1, w: 0 },
      true
    );

    const { width, height, length } = definition.boundingBox;
    const colliderDesc = RAPIER.ColliderDesc.cuboid(width / 2, height / 2, length / 2)
      .setCollisionGroups(DEFAULT_GROUPS.vehicle)
      .setFriction(0.3)
      .setRestitution(0.1)
      .setDensity(1);
    this.collider = physicsWorld.createCollider(colliderDesc, this.rigidBody);

    this.wheelStates = definition.wheels.map(() => ({ isGrounded: false, compression: 0, steerAngle: 0, contactPoint: null }));
  }

  /**
   * @param throttleInput -1..1 (negative = reverse/brake depending on current velocity)
   * @param steerInput -1..1
   * @param handbrake reduces lateral grip for drifting
   */
  update(deltaSeconds: number, throttleInput: number, steerInput: number, handbrake: boolean): void {
    const def = this.definition;
    const RAPIER = this.physicsWorld.RAPIER;
    const world = this.physicsWorld.world;

    // smooth steering toward target
    const targetSteer = steerInput * def.steering.maxSteerAngleRadians;
    const steerLerp = 1 - Math.exp(-def.steering.steerSpeed * deltaSeconds);
    this.currentSteerAngle += (targetSteer - this.currentSteerAngle) * steerLerp;

    const chassisPos = this.rigidBody.translation();
    const chassisRot = this.rigidBody.rotation();
    const quaternion = new THREE.Quaternion(chassisRot.x, chassisRot.y, chassisRot.z, chassisRot.w);
    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(quaternion);

    const linvel = this.rigidBody.linvel();
    const velocity = new THREE.Vector3(linvel.x, linvel.y, linvel.z);
    this.currentSpeedMps = velocity.dot(forward);

    let groundedCount = 0;

    def.wheels.forEach((wheel, i) => {
      const state = this.wheelStates[i];
      const localOffset = new THREE.Vector3(wheel.position.x, wheel.position.y, wheel.position.z);
      const worldOffset = localOffset.clone().applyQuaternion(quaternion);
      const wheelWorldPos = new THREE.Vector3(chassisPos.x, chassisPos.y, chassisPos.z).add(worldOffset);

      const rayOrigin = { x: wheelWorldPos.x, y: wheelWorldPos.y, z: wheelWorldPos.z };
      const rayDir = { x: 0, y: -1, z: 0 };
      const maxDist = def.suspension.restLength + wheel.radius;

      const ray = new RAPIER.Ray(rayOrigin, rayDir);
      const hit = world.castRayAndGetNormal(ray, maxDist, true, undefined, DEFAULT_GROUPS.terrain, this.collider, undefined);

      if (hit) {
        groundedCount++;
        const hitDistance = hit.timeOfImpact;
        const compression = THREE.MathUtils.clamp(1 - (hitDistance - wheel.radius) / def.suspension.restLength, 0, 1);
        state.isGrounded = true;
        state.compression = compression;
        const point = ray.pointAt(hitDistance);
        state.contactPoint = new THREE.Vector3(point.x, point.y, point.z);

        // spring + damper force along world up (approximation: use hit normal)
        const normal = new THREE.Vector3(hit.normal.x, hit.normal.y, hit.normal.z);
        const springForce = compression * def.suspension.stiffness;

        const pointVelocity = this.getPointVelocity(wheelWorldPos);
        const compressionVelocity = pointVelocity.dot(normal);
        const damperForce = -compressionVelocity * def.suspension.damping;

        const suspensionForce = normal.clone().multiplyScalar(Math.max(0, springForce + damperForce));
        this.rigidBody.applyImpulseAtPoint(
          { x: suspensionForce.x * deltaSeconds, y: suspensionForce.y * deltaSeconds, z: suspensionForce.z * deltaSeconds },
          wheelWorldPos,
          true
        );

        // steering visual angle
        state.steerAngle = wheel.isSteering ? this.currentSteerAngle : 0;

        // drive force
        if (wheel.isDriven && throttleInput !== 0) {
          const forceMag = throttleInput > 0 ? def.engine.maxForwardForce : -def.engine.maxReverseForce;
          const driveForce = forward.clone().multiplyScalar(forceMag * Math.abs(throttleInput));
          this.rigidBody.applyImpulseAtPoint(
            { x: driveForce.x * deltaSeconds, y: 0, z: driveForce.z * deltaSeconds },
            wheelWorldPos,
            true
          );
        }

        // braking (throttle opposes current motion direction, or explicit brake via near-zero throttle at speed)
        if (throttleInput === 0 && Math.abs(this.currentSpeedMps) > 0.3) {
          const brakeDir = forward.clone().multiplyScalar(-Math.sign(this.currentSpeedMps) * def.engine.brakeForce * 0.15);
          this.rigidBody.applyImpulseAtPoint({ x: brakeDir.x * deltaSeconds, y: 0, z: brakeDir.z * deltaSeconds }, wheelWorldPos, true);
        }

        // lateral grip: cancel sideways velocity at contact point (this is what makes it corner)
        const grip = handbrake ? def.traction.driftGrip : def.traction.tireGrip;
        const wheelPointVel = this.getPointVelocity(wheelWorldPos);
        const lateralSpeed = wheelPointVel.dot(right);
        const gripImpulse = right.clone().multiplyScalar(-lateralSpeed * grip * def.mass * 0.15);
        this.rigidBody.applyImpulseAtPoint({ x: gripImpulse.x, y: 0, z: gripImpulse.z }, wheelWorldPos, true);
      } else {
        state.isGrounded = false;
        state.compression = 0;
        state.contactPoint = null;
      }
    });

    // keep chassis roughly upright when fully airborne (avoid endless tumbling)
    if (groundedCount === 0) {
      const angvel = this.rigidBody.angvel();
      this.rigidBody.setAngvel({ x: angvel.x * 0.98, y: angvel.y * 0.98, z: angvel.z * 0.98 }, true);
    }
  }

  private getPointVelocity(worldPoint: THREE.Vector3): THREE.Vector3 {
    const linvel = this.rigidBody.linvel();
    const angvel = this.rigidBody.angvel();
    const com = this.rigidBody.translation();

    const r = new THREE.Vector3(worldPoint.x - com.x, worldPoint.y - com.y, worldPoint.z - com.z);
    const omega = new THREE.Vector3(angvel.x, angvel.y, angvel.z);
    const rotationalVel = omega.clone().cross(r);

    return new THREE.Vector3(linvel.x, linvel.y, linvel.z).add(rotationalVel);
  }

  get speedKph(): number {
    return Math.abs(this.currentSpeedMps) * 3.6;
  }

  get speedMps(): number {
    return this.currentSpeedMps;
  }

  /** Resets the vehicle upright at a position — used by VehicleController's "reset" action when flipped/stuck. */
  reset(position: THREE.Vector3, yawRadians = 0): void {
    this.rigidBody.setTranslation({ x: position.x, y: position.y, z: position.z }, true);
    const quat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yawRadians);
    this.rigidBody.setRotation({ x: quat.x, y: quat.y, z: quat.z, w: quat.w }, true);
    this.rigidBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.rigidBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  }

  dispose(): void {
    this.physicsWorld.removeRigidBody(this.rigidBody);
  }
}
