import * as THREE from "three";

/**
 * Camera
 * -------
 * Owns the THREE.PerspectiveCamera instance and handles aspect-ratio resize.
 * Positioning/following logic lives in CameraController, VehicleCamera, and
 * ThirdPersonCamera — this class is intentionally dumb.
 */
export class Camera {
  readonly instance: THREE.PerspectiveCamera;

  constructor(container: HTMLElement, fov = 65, near = 0.1, far = 2000) {
    const aspect = container.clientWidth / container.clientHeight;
    this.instance = new THREE.PerspectiveCamera(fov, aspect, near, far);
    this.instance.position.set(0, 5, 10);

    window.addEventListener("resize", () => this.handleResize(container));
  }

  private handleResize(container: HTMLElement): void {
    this.instance.aspect = container.clientWidth / container.clientHeight;
    this.instance.updateProjectionMatrix();
  }
}
