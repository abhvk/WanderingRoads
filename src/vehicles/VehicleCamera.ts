import * as THREE from "three";
import { CameraController } from "@rendering/CameraController";
import type { Vehicle } from "./Vehicle";

/**
 * VehicleCamera
 * --------------
 * Builds on the generic CameraController but adds driving-specific feel:
 * FOV widens slightly with speed (a cheap, common "sense of speed" trick),
 * and the follow offset pulls back a bit at higher speed.
 */
export class VehicleCamera {
  private controller: CameraController;
  private baseFov: number;

  constructor(private readonly camera: THREE.PerspectiveCamera) {
    this.controller = new CameraController(camera);
    this.controller.offset.set(0, 3.2, -7.5);
    this.controller.lookOffset.set(0, 1.3, 3);
    this.baseFov = camera.fov;
  }

  update(vehicle: Vehicle, deltaSeconds: number): void {
    const t = vehicle.physics.rigidBody.translation();
    const r = vehicle.physics.rigidBody.rotation();
    const position = new THREE.Vector3(t.x, t.y, t.z);
    const quaternion = new THREE.Quaternion(r.x, r.y, r.z, r.w);

    const speedFactor = Math.min(1, vehicle.physics.speedKph / 140);
    this.controller.offset.z = -7.5 - speedFactor * 2.5;

    this.controller.update(position, quaternion, deltaSeconds, true);

    const targetFov = this.baseFov + speedFactor * 8;
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, 1 - Math.exp(-3 * deltaSeconds));
    this.camera.updateProjectionMatrix();
  }
}
