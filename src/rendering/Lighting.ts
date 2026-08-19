import * as THREE from "three";

/**
 * Lighting
 * ---------
 * Owns the sun (directional light) + sky (hemisphere light) and updates
 * their position/color/intensity based on sunHeightFactor (0..1) coming
 * from TimeSystem. Kept separate from Sky.ts (skybox/shader) and
 * SunController/MoonController (higher-level, added as the environment
 * system grows) — for now this is the single practical lighting rig.
 */
export class Lighting {
  readonly sun: THREE.DirectionalLight;
  readonly hemi: THREE.HemisphereLight;

  private readonly dayColor = new THREE.Color(0xfff2d8);
  private readonly duskColor = new THREE.Color(0xff8f5c);
  private readonly nightColor = new THREE.Color(0x33406b);

  constructor(shadowMapSize: number) {
    this.sun = new THREE.DirectionalLight(0xffffff, 2.2);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(shadowMapSize, shadowMapSize);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 300;
    this.sun.shadow.camera.left = -80;
    this.sun.shadow.camera.right = 80;
    this.sun.shadow.camera.top = 80;
    this.sun.shadow.camera.bottom = -80;
    this.sun.shadow.bias = -0.0015;

    this.hemi = new THREE.HemisphereLight(0x87b6e0, 0x3a3a2e, 0.6);
  }

  addTo(scene: THREE.Scene): void {
    scene.add(this.sun, this.sun.target, this.hemi);
  }

  /** @param sunHeightFactor 0 = midnight, 1 = solar noon */
  update(sunHeightFactor: number, followTarget: THREE.Vector3): void {
    const angle = sunHeightFactor * Math.PI;
    const radius = 150;
    this.sun.position.set(
      followTarget.x + Math.cos(angle) * radius,
      Math.max(5, Math.sin(angle) * radius),
      followTarget.z + radius * 0.3
    );
    this.sun.target.position.copy(followTarget);

    const intensity = THREE.MathUtils.clamp(sunHeightFactor * 2.2, 0.05, 2.2);
    this.sun.intensity = intensity;
    this.hemi.intensity = THREE.MathUtils.clamp(0.15 + sunHeightFactor * 0.6, 0.15, 0.75);

    const color = new THREE.Color();
    if (sunHeightFactor > 0.5) {
      color.lerpColors(this.duskColor, this.dayColor, (sunHeightFactor - 0.5) * 2);
    } else {
      color.lerpColors(this.nightColor, this.duskColor, sunHeightFactor * 2);
    }
    this.sun.color.copy(color);
  }
}
