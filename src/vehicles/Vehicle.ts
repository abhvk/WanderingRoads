import * as THREE from "three";
import type RAPIER from "@dimforge/rapier3d-compat";
import type { PhysicsWorld } from "@/physics/PhysicsWorld";
import type { VehicleDefinition } from "./VehicleDefinition";
import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";
import { DEFAULT_GROUPS } from "@/physics/CollisionLayers";
import { MaterialFactory } from "@rendering/MaterialFactory";

let nextVehicleId = 1;

const BODY_COLORS: Record<string, number> = {
  car_wanderer: 0x3a6ea5,
  motorcycle_ranger: 0xc04030,
  truck_hauler: 0x5a6a40,
  caravan_trailer: 0xc8b070
};

/**
 * Vehicle
 * -------
 * Rapier rigid body + stylized visual mesh. Driving forces applied by
 * VehicleController.
 */
export class Vehicle {
  readonly instanceId: string;
  readonly definition: VehicleDefinition;
  readonly rigidBody: RAPIER.RigidBody;
  readonly mesh: THREE.Group;
  readonly fuel: { current: number; capacity: number };
  readonly damage: { healthPercentage: number };

  private wheelMeshes: THREE.Object3D[] = [];

  constructor(
    definition: VehicleDefinition,
    private readonly physicsWorld: PhysicsWorld,
    position: THREE.Vector3,
    _eventBus: EventBus<GameEventMap>
  ) {
    this.instanceId = `veh_${nextVehicleId++}`;
    this.definition = definition;
    this.fuel = {
      current: definition.fuel.capacityLiters,
      capacity: definition.fuel.capacityLiters
    };
    this.damage = { healthPercentage: 1 };

    const RAPIER = physicsWorld.RAPIER;
    const bb = definition.boundingBox;

    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(position.x, position.y, position.z)
      .setAdditionalMass(definition.mass)
      .setLinearDamping(0.25)
      .setAngularDamping(1.8)
      .setCcdEnabled(true);
    this.rigidBody = physicsWorld.createRigidBody(bodyDesc);

    const colliderDesc = RAPIER.ColliderDesc.cuboid(bb.width / 2, (bb.height / 2) * 0.7, bb.length / 2)
      .setTranslation(0, bb.height * 0.05, 0)
      .setCollisionGroups(DEFAULT_GROUPS.vehicle)
      .setFriction(0.9)
      .setRestitution(0.05)
      .setDensity(0);
    physicsWorld.createCollider(colliderDesc, this.rigidBody);

    this.mesh = this.buildPlaceholderMesh();
  }

  private buildPlaceholderMesh(): THREE.Group {
    const group = new THREE.Group();
    group.name = `Vehicle[${this.definition.id}]`;
    const bb = this.definition.boundingBox;
    const color = BODY_COLORS[this.definition.id] ?? 0x4a6a8a;
    const isBike = this.definition.category === "motorcycle";
    const isTruck = this.definition.category === "truck";

    if (isBike) {
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 0.35, bb.length * 0.7),
        MaterialFactory.vehicleBody(color)
      );
      frame.position.y = 0.55;
      frame.castShadow = true;
      group.add(frame);

      const tank = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 0.28, 0.55),
        MaterialFactory.vehicleBody(color)
      );
      tank.position.set(0, 0.75, 0.15);
      tank.castShadow = true;
      group.add(tank);

      const seat = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.12, 0.45),
        MaterialFactory.prop(0x1a1a1a, 0.9)
      );
      seat.position.set(0, 0.78, -0.25);
      group.add(seat);
    } else {
      const bodyH = isTruck ? bb.height * 0.5 : bb.height * 0.45;
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(bb.width * 0.95, bodyH, bb.length * 0.92),
        MaterialFactory.vehicleBody(color)
      );
      body.position.y = bodyH * 0.35;
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);

      const cabinW = bb.width * (isTruck ? 0.9 : 0.88);
      const cabinH = bb.height * (isTruck ? 0.45 : 0.38);
      const cabinL = bb.length * (isTruck ? 0.28 : 0.42);
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(cabinW, cabinH, cabinL),
        MaterialFactory.vehicleBody(Math.floor(color * 0.85))
      );
      cabin.position.set(0, bodyH * 0.55 + cabinH * 0.4, isTruck ? bb.length * 0.22 : -bb.length * 0.02);
      cabin.castShadow = true;
      group.add(cabin);

      const glass = new THREE.Mesh(
        new THREE.BoxGeometry(cabinW * 0.92, cabinH * 0.7, cabinL * 0.85),
        MaterialFactory.vehicleGlass()
      );
      glass.position.copy(cabin.position);
      glass.position.y += 0.05;
      group.add(glass);

      if (isTruck) {
        const bed = new THREE.Mesh(
          new THREE.BoxGeometry(bb.width * 0.9, 0.15, bb.length * 0.5),
          MaterialFactory.prop(0x3a3a3a, 0.8)
        );
        bed.position.set(0, bodyH * 0.55, -bb.length * 0.2);
        group.add(bed);
      }
    }

    for (const w of this.definition.wheels) {
      const wheelGroup = new THREE.Group();
      const tire = new THREE.Mesh(
        new THREE.CylinderGeometry(w.radius, w.radius, isBike ? 0.16 : 0.22, 12),
        MaterialFactory.prop(0x1a1a1a, 0.95, 0.05)
      );
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      wheelGroup.add(tire);

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(w.radius * 0.4, w.radius * 0.4, isBike ? 0.18 : 0.24, 8),
        MaterialFactory.prop(0x888888, 0.4, 0.6)
      );
      hub.rotation.z = Math.PI / 2;
      wheelGroup.add(hub);

      wheelGroup.position.set(w.position.x, w.position.y, w.position.z);
      group.add(wheelGroup);
      this.wheelMeshes.push(wheelGroup);
    }

    if (!isBike) {
      for (const sx of [-1, 1]) {
        const light = new THREE.Mesh(
          new THREE.BoxGeometry(0.2, 0.15, 0.08),
          MaterialFactory.prop(0xfff0c0, 0.3, 0.8)
        );
        light.position.set(sx * bb.width * 0.35, bb.height * 0.25, bb.length * 0.46);
        group.add(light);
      }
    }

    return group;
  }

  applyEngineForce(force: number): void {
    const forward = this.getForward();
    const scale = 0.018;
    this.rigidBody.applyImpulse(
      { x: forward.x * force * scale, y: 0, z: forward.z * force * scale },
      true
    );
  }

  applySteering(steerAngle: number, dt: number): void {
    const speed = this.getHorizontalSpeed();
    if (speed < 0.4) return;
    const forwardDot =
      this.rigidBody.linvel().x * this.getForward().x +
      this.rigidBody.linvel().z * this.getForward().z;
    const sign = Math.sign(forwardDot) || 1;
    const torque = steerAngle * Math.min(speed, 14) * 1.1 * sign;
    this.rigidBody.applyTorqueImpulse({ x: 0, y: torque * dt * 55, z: 0 }, true);
  }

  applyBrake(amount: number): void {
    const vel = this.rigidBody.linvel();
    const factor = 1 - Math.min(0.25, amount * 0.1);
    this.rigidBody.setLinvel({ x: vel.x * factor, y: vel.y, z: vel.z * factor }, true);
    const av = this.rigidBody.angvel();
    this.rigidBody.setAngvel({ x: av.x * 0.9, y: av.y * 0.85, z: av.z * 0.9 }, true);
  }

  getForward(): THREE.Vector3 {
    const r = this.rigidBody.rotation();
    const q = new THREE.Quaternion(r.x, r.y, r.z, r.w);
    return new THREE.Vector3(0, 0, 1).applyQuaternion(q);
  }

  getHorizontalSpeed(): number {
    const v = this.rigidBody.linvel();
    return Math.sqrt(v.x * v.x + v.z * v.z);
  }

  syncVisuals(): void {
    const t = this.rigidBody.translation();
    this.mesh.position.set(t.x, t.y, t.z);
    const r = this.rigidBody.rotation();
    this.mesh.quaternion.set(r.x, r.y, r.z, r.w);

    const speed = this.getHorizontalSpeed();
    for (const w of this.wheelMeshes) {
      w.rotation.x += speed * 0.06;
    }
  }

  dispose(): void {
    this.physicsWorld.removeRigidBody(this.rigidBody);
    this.mesh.parent?.remove(this.mesh);
  }
}
