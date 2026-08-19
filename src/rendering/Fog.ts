import * as THREE from "three";

/**
 * Fog
 * ----
 * Thin wrapper around THREE.Fog so BiomeManager / WeatherSystem can push
 * target near/far/color values and have them blend smoothly instead of
 * popping.
 */
export class FogController {
  readonly fog: THREE.Fog;
  private targetNear: number;
  private targetFar: number;
  private targetColor: THREE.Color;

  constructor(scene: THREE.Scene, color: number, near: number, far: number) {
    this.fog = new THREE.Fog(color, near, far);
    scene.fog = this.fog;
    this.targetNear = near;
    this.targetFar = far;
    this.targetColor = new THREE.Color(color);
  }

  setTarget(color: THREE.Color, near: number, far: number): void {
    this.targetColor = color;
    this.targetNear = near;
    this.targetFar = far;
  }

  update(deltaSeconds: number, smoothing = 1.5): void {
    const t = 1 - Math.exp(-smoothing * deltaSeconds);
    this.fog.near = THREE.MathUtils.lerp(this.fog.near, this.targetNear, t);
    this.fog.far = THREE.MathUtils.lerp(this.fog.far, this.targetFar, t);
    this.fog.color.lerp(this.targetColor, t);
  }
}
