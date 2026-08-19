import * as THREE from "three";
import { VehiclePhysics } from "./VehiclePhysics";
import { FuelSystem } from "./FuelSystem";
import { VehicleDamage } from "./VehicleDamage";
import { VehicleStats } from "./VehicleStats";
import { UpgradeSystem } from "./UpgradeSystem";
import type { VehicleDefinition } from "./VehicleDefinition";
import type { PhysicsWorld } from "@/physics/PhysicsWorld";
import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";
import { MaterialFactory } from "@rendering/MaterialFactory";

let vehicleInstanceCounter = 0;

/**
 * Vehicle
 * --------
 * Composition root for one vehicle instance: owns VehiclePhysics, FuelSystem,
 * VehicleDamage, VehicleStats/UpgradeSystem, and the THREE visual mesh
 * (placeholder box geometry until modelUrl assets exist — see
 * buildPlaceholderMesh). Does NOT own input handling (VehicleController) or
 * camera (VehicleCamera) — those are separate per the "composition, not one
 * giant class" architecture requirement.
 */
export class Vehicle {
  readonly instanceId: string;
  readonly definition: VehicleDefinition;
  readonly physics: VehiclePhysics;
  readonly fuel: FuelSystem;
  readonly damage: VehicleDamage;
  readonly stats = new VehicleStats();
  readonly upgrades = new UpgradeSystem();
  readonly mesh: THREE.Group;

  private wheelMeshes: THREE.Mesh[] = [];

  constructor(definition: VehicleDefinition, physicsWorld: PhysicsWorld, spawnPosition: THREE.Vector3, private readonly eventBus: EventBus<GameEventMap>) {
    this.instanceId = `${definition.id}_${vehicleInstanceCounter++}`;
    this.definition = definition;
    this.physics = new VehiclePhysics(physicsWorld, definition, spawnPosition);
    this.fuel = new FuelSystem(this.instanceId, definition.fuel.capacityLiters, definition.fuel.consumptionPerSecondAtFullThrottle, eventBus);
    this.damage = new VehicleDamage(this.instanceId, definition.health.maxHealth, eventBus);

    this.mesh = this.buildPlaceholderMesh();

    eventBus.emit("vehicle:spawned", { vehicleId: this.instanceId, definitionId: definition.id });
  }

  private buildPlaceholderMesh(): THREE.Group {
    const group = new THREE.Group();
    group.name = `Vehicle[${this.instanceId}]`;

    const { width, height, length } = this.definition.boundingBox;
    const bodyGeo = new THREE.BoxGeometry(width, height * 0.7, length);
    const body = new THREE.Mesh(bodyGeo, MaterialFactory.vehiclePaint(this.pickBodyColor()));
    body.position.y = height * 0.15;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const cabinGeo = new THREE.BoxGeometry(width * 0.85, height * 0.4, length * 0.45);
    const cabin = new THREE.Mesh(cabinGeo, MaterialFactory.glass());
    cabin.position.set(0, height * 0.55, length * 0.05);
    cabin.castShadow = true;
    group.add(cabin);

    const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.28, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const wheel of this.definition.wheels) {
      const wheelMesh = new THREE.Mesh(wheelGeo, MaterialFactory.prop(0x181818, 0.7));
      wheelMesh.position.set(wheel.position.x, wheel.position.y, wheel.position.z);
      wheelMesh.castShadow = true;
      this.wheelMeshes.push(wheelMesh);
      group.add(wheelMesh);
    }

    return group;
  }

  private pickBodyColor(): number {
    const palette: Record<string, number> = {
      car: 0xd1592f,
      truck: 0x3f5c73,
      motorcycle: 0x2a2a2a,
      caravan: 0xe8c98a
    };
    return palette[this.definition.category] ?? 0x888888;
  }

  /** Syncs the visual mesh + wheel spin/steer to the physics body. Call after physics step. */
  syncVisuals(): void {
    const t = this.physics.rigidBody.translation();
    const r = this.physics.rigidBody.rotation();
    this.mesh.position.set(t.x, t.y, t.z);
    this.mesh.quaternion.set(r.x, r.y, r.z, r.w);

    this.physics.wheelStates.forEach((state, i) => {
      const wheelMesh = this.wheelMeshes[i];
      if (!wheelMesh) return;
      wheelMesh.rotation.y = state.steerAngle;
    });
  }

  update(deltaSeconds: number, throttleInput: number, steerInput: number, handbrake: boolean): void {
    if (!this.fuel.isEmpty) {
      this.physics.update(deltaSeconds, throttleInput, steerInput, handbrake);
    } else {
      this.physics.update(deltaSeconds, 0, steerInput, handbrake); // coast, no drive force
    }
    this.fuel.update(deltaSeconds, throttleInput);
    this.eventBus.emit("vehicle:speedChanged", { vehicleId: this.instanceId, speedKph: this.physics.speedKph });
  }

  dispose(): void {
    this.physics.dispose();
    this.mesh.parent?.remove(this.mesh);
  }
}
