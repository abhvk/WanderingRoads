import * as THREE from "three";

/**
 * Renderer
 * ---------
 * Thin wrapper around THREE.WebGLRenderer. Kept separate from SceneManager
 * so the renderer implementation (WebGL2 today, WebGPU later) can be swapped
 * without touching scene/camera/game logic. Anything renderer-backend
 * specific (tone mapping, shadow config, pixel ratio) lives here.
 */
export class Renderer {
  readonly domElement: HTMLCanvasElement;
  private webgl: THREE.WebGLRenderer;

  constructor(container: HTMLElement, pixelRatioCap: number) {
    this.webgl = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance"
    });
    this.webgl.setPixelRatio(Math.min(window.devicePixelRatio, pixelRatioCap));
    this.webgl.setSize(container.clientWidth, container.clientHeight);
    this.webgl.shadowMap.enabled = true;
    this.webgl.shadowMap.type = THREE.PCFSoftShadowMap;
    this.webgl.toneMapping = THREE.ACESFilmicToneMapping;
    this.webgl.toneMappingExposure = 1.05;
    this.webgl.outputColorSpace = THREE.SRGBColorSpace;

    this.domElement = this.webgl.domElement;
    container.appendChild(this.domElement);

    window.addEventListener("resize", () => this.handleResize(container));
  }

  private handleResize(container: HTMLElement): void {
    const width = container.clientWidth;
    const height = container.clientHeight;
    this.webgl.setSize(width, height);
  }

  render(scene: THREE.Scene, camera: THREE.Camera): void {
    this.webgl.render(scene, camera);
  }

  get instance(): THREE.WebGLRenderer {
    return this.webgl;
  }

  dispose(): void {
    this.webgl.dispose();
  }
}
