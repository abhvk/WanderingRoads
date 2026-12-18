import * as THREE from "three";

/**
 * Renderer
 * --------
 * Owns the WebGLRenderer and exposes the canvas + render method.
 */
export class Renderer {
  readonly instance: THREE.WebGLRenderer;
  readonly domElement: HTMLCanvasElement;

  constructor(container: HTMLElement, pixelRatioCap = 2) {
    this.instance = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance"
    });
    this.instance.setPixelRatio(Math.min(window.devicePixelRatio, pixelRatioCap));
    this.instance.setSize(container.clientWidth, container.clientHeight);
    this.instance.shadowMap.enabled = true;
    this.instance.shadowMap.type = THREE.PCFSoftShadowMap;
    this.instance.outputColorSpace = THREE.SRGBColorSpace;
    this.instance.toneMapping = THREE.ACESFilmicToneMapping;
    this.instance.toneMappingExposure = 1.05;

    this.domElement = this.instance.domElement;
    container.appendChild(this.domElement);

    window.addEventListener("resize", this.onResize);
  }

  private onResize = (): void => {
    const parent = this.domElement.parentElement;
    if (!parent) return;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    this.instance.setSize(w, h);
  };

  render(scene: THREE.Scene, camera: THREE.Camera): void {
    this.instance.render(scene, camera);
  }

  dispose(): void {
    window.removeEventListener("resize", this.onResize);
    this.instance.dispose();
    this.domElement.remove();
  }
}
