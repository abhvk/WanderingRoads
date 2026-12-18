import * as THREE from "three";
import type { SceneManager } from "./SceneManager";

/**
 * Environment
 * -----------
 * Handles sky color, ambient + directional (sun) lighting, fog, and simple
 * day/night tinting driven by TimeSystem's sunHeightFactor.
 */
export class Environment {
  private ambient: THREE.AmbientLight;
  private sun: THREE.DirectionalLight;
  private hemi: THREE.HemisphereLight;

  constructor(
    private readonly scene: THREE.Scene,
    private readonly sceneManager: SceneManager,
    shadowMapSize: number,
    fogNear: number,
    fogFar: number
  ) {
    this.scene.fog = new THREE.Fog(0x87a0b8, fogNear, fogFar);

    this.ambient = new THREE.AmbientLight(0xffffff, 0.35);
    this.scene.add(this.ambient);

    this.hemi = new THREE.HemisphereLight(0xb1d0ff, 0x6b7a4e, 0.45);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff2d6, 1.35);
    this.sun.position.set(40, 80, 20);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(shadowMapSize, shadowMapSize);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 220;
    this.sun.shadow.camera.left = -80;
    this.sun.shadow.camera.right = 80;
    this.sun.shadow.camera.top = 80;
    this.sun.shadow.camera.bottom = -80;
    this.sun.shadow.bias = -0.00025;
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);
  }

  /**
   * @param sunHeightFactor 0 at night → 1 at noon
   * @param playerPosition used to keep the shadow camera centered on the player
   */
  update(sunHeightFactor: number, _dt: number, playerPosition: THREE.Vector3): void {
    const day = THREE.MathUtils.clamp(sunHeightFactor, 0, 1);
    const night = 1 - day;

    // Sky / fog color
    const daySky = new THREE.Color(0x87a0b8);
    const duskSky = new THREE.Color(0xc47850);
    const nightSky = new THREE.Color(0x0b1020);
    const sky = daySky.clone().lerp(duskSky, Math.max(0, 1 - day * 2));
    if (day < 0.25) {
      sky.lerp(nightSky, 1 - day / 0.25);
    }
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.copy(sky);
    }
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.copy(sky);
    }

    // Light intensities
    this.sun.intensity = 0.15 + day * 1.35;
    this.ambient.intensity = 0.12 + day * 0.28;
    this.hemi.intensity = 0.15 + day * 0.35;

    // Sun position (simple arc)
    const angle = (day - 0.5) * Math.PI; // -90° .. +90°
    this.sun.position.set(
      Math.cos(angle) * 60 + playerPosition.x,
      Math.sin(Math.max(0.05, day)) * 90,
      Math.sin(angle) * 40 + playerPosition.z
    );
    this.sun.target.position.copy(playerPosition);
    this.sun.target.updateMatrixWorld();

    // Warm tint at low sun
    const warm = new THREE.Color(0xffe0b0);
    const noon = new THREE.Color(0xfff5e6);
    this.sun.color.copy(noon).lerp(warm, night * 0.7);
  }

  dispose(): void {
    this.scene.remove(this.ambient, this.sun, this.hemi, this.sun.target);
    this.ambient.dispose();
    this.sun.dispose();
    this.hemi.dispose();
  }
}
