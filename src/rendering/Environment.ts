import * as THREE from "three";
import { Sky } from "./Sky";
import { FogController } from "./Fog";
import { Lighting } from "./Lighting";

/**
 * Environment
 * ------------
 * Composes Sky + FogController + Lighting into one update surface driven by
 * TimeSystem (and later WeatherSystem/BiomeManager). Game.ts only needs to
 * call `environment.update(sunHeightFactor, deltaSeconds, playerPosition)`.
 */
export class Environment {
  readonly sky: Sky;
  readonly fog: FogController;
  readonly lighting: Lighting;

  constructor(scene: THREE.Scene, sceneManager: { addTo: (layer: "sky", obj: THREE.Object3D) => void }, shadowMapSize: number, fogNear: number, fogFar: number) {
    this.sky = new Sky();
    sceneManager.addTo("sky", this.sky.mesh);

    this.fog = new FogController(scene, 0xdcefff, fogNear, fogFar);
    this.lighting = new Lighting(shadowMapSize);
    this.lighting.addTo(scene);
  }

  update(sunHeightFactor: number, deltaSeconds: number, followTarget: THREE.Vector3): void {
    this.sky.update(sunHeightFactor);
    this.lighting.update(sunHeightFactor, followTarget);
    this.fog.update(deltaSeconds);
  }
}
