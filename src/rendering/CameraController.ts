import * as THREE from "three";

/**
 * CameraController
 * ----------------
 * Shared soft-follow camera helper used by ThirdPersonCamera and others.
 */
export class CameraController {
  readonly offset = new THREE.Vector3(0, 2.5, -5);
  readonly lookOffset = new THREE.Vector3(0, 1.4, 0);

  private readonly currentPos = new THREE.Vector3();
  private readonly currentLook = new THREE.Vector3();
  private initialized = false;

  constructor(private readonly camera: THREE.PerspectiveCamera) {}

  update(
    targetPosition: THREE.Vector3,
    targetRotation: THREE.Quaternion,
    deltaSeconds: number,
    /** When true, offset is already in world space (used by orbiting third-person). */
    offsetIsWorldSpace = false
  ): void {
    let desiredPos: THREE.Vector3;
    if (offsetIsWorldSpace) {
      desiredPos = targetPosition.clone().add(this.offset);
    } else {
      desiredPos = this.offset.clone().applyQuaternion(targetRotation).add(targetPosition);
    }
    const desiredLook = this.lookOffset.clone().add(targetPosition);

    if (!this.initialized) {
      this.currentPos.copy(desiredPos);
      this.currentLook.copy(desiredLook);
      this.initialized = true;
    } else {
      const t = 1 - Math.exp(-10 * deltaSeconds);
      this.currentPos.lerp(desiredPos, t);
      this.currentLook.lerp(desiredLook, t);
    }

    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentLook);
  }

  reset(): void {
    this.initialized = false;
  }
}
