import * as THREE from "three";

/**
 * Camera
 * ------
 * Thin owner of the main PerspectiveCamera. Controllers (ThirdPersonCamera,
 * VehicleCamera) mutate this.instance each frame.
 */
export class Camera {
  readonly instance: THREE.PerspectiveCamera;

  constructor(container: HTMLElement) {
    const aspect = container.clientWidth / Math.max(1, container.clientHeight);
    this.instance = new THREE.PerspectiveCamera(60, aspect, 0.15, 1200);
    this.instance.position.set(0, 8, 12);

    window.addEventListener("resize", this.onResize);
  }

  private onResize = (): void => {
    const parent = document.getElementById("app");
    if (!parent) return;
    this.instance.aspect = parent.clientWidth / Math.max(1, parent.clientHeight);
    this.instance.updateProjectionMatrix();
  };

  dispose(): void {
    window.removeEventListener("resize", this.onResize);
  }
}
