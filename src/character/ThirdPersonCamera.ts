import * as THREE from "three";
import { CameraController } from "@rendering/CameraController";
import type { Character } from "./Character";

/**
 * ThirdPersonCamera
 * -------------------
 * On-foot equivalent of VehicleCamera: builds on the shared
 * CameraController but with a closer, higher offset appropriate for
 * walking, and reads mouse look (lookX/lookY) to orbit around the character
 * rather than rigidly following character facing (so the player can look
 * around while walking straight, standard third-person behavior).
 */
export class ThirdPersonCamera {
  private controller: CameraController;
  private yaw = 0;
  private pitch = 0.3;

  constructor(private readonly camera: THREE.PerspectiveCamera) {
    this.controller = new CameraController(camera);
    this.controller.offset.set(0, 2.2, -4.5);
    this.controller.lookOffset.set(0, 1.5, 0);
  }

  /** Call with raw mouse look deltas each frame before update(). */
  applyLook(lookX: number, lookY: number): void {
    this.yaw -= lookX;
    this.pitch = THREE.MathUtils.clamp(this.pitch - lookY, -0.8, 1.1);
  }

  get cameraYaw(): number {
    return this.yaw;
  }

  update(character: Character, deltaSeconds: number): void {
    const t = character.rigidBody.translation();
    const position = new THREE.Vector3(t.x, t.y, t.z);

    // orbit offset around character based on yaw/pitch, rather than following character rotation
    const distance = 4.5;
    const height = 2.2 + Math.sin(this.pitch) * 2;
    const offset = new THREE.Vector3(Math.sin(this.yaw) * distance, height, Math.cos(this.yaw) * -distance * Math.cos(this.pitch));

    this.controller.offset.copy(offset);
    const identity = new THREE.Quaternion();
    this.controller.update(position, identity, deltaSeconds, true);
  }
}
