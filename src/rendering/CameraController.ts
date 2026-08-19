import * as THREE from "three";

/**
 * CameraController
 * ------------------
 * Generic smoothed follow-camera: given a target position/orientation and an
 * offset, it lerps the camera toward the ideal position each frame.
 * VehicleCamera and ThirdPersonCamera both build on this rather than
 * duplicating smoothing math.
 */
export class CameraController {
  offset = new THREE.Vector3(0, 4, -8);
  lookOffset = new THREE.Vector3(0, 1.2, 0);
  positionSmoothing = 6; // higher = snappier
  lookSmoothing = 8;

  private idealPosition = new THREE.Vector3();
  private idealLookAt = new THREE.Vector3();
  private currentLookAt = new THREE.Vector3();

  constructor(private readonly camera: THREE.PerspectiveCamera) {}

  /**
   * @param targetPosition world-space position of the followed object
   * @param targetQuaternion world-space rotation of the followed object
   * @param deltaSeconds frame delta
   * @param yawOnly if true, ignore pitch/roll of target when computing offset (keeps camera stable)
   */
  update(targetPosition: THREE.Vector3, targetQuaternion: THREE.Quaternion, deltaSeconds: number, yawOnly = true): void {
    const rotation = new THREE.Quaternion();
    if (yawOnly) {
      const euler = new THREE.Euler().setFromQuaternion(targetQuaternion, "YXZ");
      rotation.setFromEuler(new THREE.Euler(0, euler.y, 0));
    } else {
      rotation.copy(targetQuaternion);
    }

    this.idealPosition.copy(this.offset).applyQuaternion(rotation).add(targetPosition);
    this.idealLookAt.copy(this.lookOffset).applyQuaternion(rotation).add(targetPosition);

    const posT = 1 - Math.exp(-this.positionSmoothing * deltaSeconds);
    const lookT = 1 - Math.exp(-this.lookSmoothing * deltaSeconds);

    this.camera.position.lerp(this.idealPosition, posT);
    this.currentLookAt.lerp(this.idealLookAt, lookT);
    this.camera.lookAt(this.currentLookAt);
  }
}
