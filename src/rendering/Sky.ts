import * as THREE from "three";

/**
 * Sky
 * ----
 * Simple gradient-sky dome using a custom ShaderMaterial (cheap, stylized —
 * matches the low-poly art direction better than a physical atmosphere
 * model). Colors are lerped between night/dawn/day presets based on
 * sunHeightFactor from TimeSystem.
 */
const VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 topColor;
  uniform vec3 bottomColor;
  uniform float offset;
  uniform float exponent;
  varying vec3 vWorldPosition;
  void main() {
    float h = normalize(vWorldPosition + offset).y;
    gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
  }
`;

export class Sky {
  readonly mesh: THREE.Mesh;
  private material: THREE.ShaderMaterial;

  private readonly presets = {
    day: { top: new THREE.Color(0x4f9ce0), bottom: new THREE.Color(0xdcefff) },
    dusk: { top: new THREE.Color(0x51447a), bottom: new THREE.Color(0xff9a6b) },
    night: { top: new THREE.Color(0x03040c), bottom: new THREE.Color(0x131b33) }
  };

  constructor(radius = 900) {
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        topColor: { value: this.presets.day.top.clone() },
        bottomColor: { value: this.presets.day.bottom.clone() },
        offset: { value: 20 },
        exponent: { value: 0.6 }
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      side: THREE.BackSide,
      depthWrite: false
    });

    const geometry = new THREE.SphereGeometry(radius, 24, 16);
    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.name = "SkyDome";
  }

  /** @param sunHeightFactor 0 = midnight, 1 = solar noon */
  update(sunHeightFactor: number): void {
    const top = new THREE.Color();
    const bottom = new THREE.Color();

    if (sunHeightFactor > 0.5) {
      const t = (sunHeightFactor - 0.5) * 2;
      top.lerpColors(this.presets.dusk.top, this.presets.day.top, t);
      bottom.lerpColors(this.presets.dusk.bottom, this.presets.day.bottom, t);
    } else {
      const t = sunHeightFactor * 2;
      top.lerpColors(this.presets.night.top, this.presets.dusk.top, t);
      bottom.lerpColors(this.presets.night.bottom, this.presets.dusk.bottom, t);
    }

    (this.material.uniforms.topColor.value as THREE.Color).copy(top);
    (this.material.uniforms.bottomColor.value as THREE.Color).copy(bottom);
  }
}
