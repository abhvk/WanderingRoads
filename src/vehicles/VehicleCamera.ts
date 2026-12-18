import * as THREE from "three";
import type { Vehicle } from "./Vehicle";

/**
 * VehicleCamera
 * -------------
 * Third-person follow camera for driving. Soft-follows behind the vehicle.
 */
export class VehicleCamera {
  private readonly offset = new THREE.Vector3(0, 3.2, -8.5);
  private readonly lookAtOffset = new THREE.Vector3(0, 1.0, 3.0);
  private readonly currentPos = new THREE.Vector3();
  private readonly currentLook = new THREE.Vector3();
  private initialized = false;

  constructor(private readonly camera: THREE.PerspectiveCamera) {}

  update(vehicle: Vehicle, dt: number): void {
    const pos = vehicle.mesh.position;
    const quat = vehicle.mesh.quaternion;

    const desiredPos = this.offset.clone().applyQuaternion(quat).add(pos);
    const desiredLook = this.lookAtOffset.clone().applyQuaternion(quat).add(pos);

    if (!this.initialized) {
      this.currentPos.copy(desiredPos);
      this.currentLook.copy(desiredLook);
      this.initialized = true;
    } else {
      const follow = 1 - Math.exp(-6 * dt);
      this.currentPos.lerp(desiredPos, follow);
      this.currentLook.lerp(desiredLook, follow);
    }

    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentLook);
  }

  reset(): void {
    this.initialized = false;
  }
}
