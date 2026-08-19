import * as THREE from "three";

/**
 * PostProcessing
 * ---------------
 * RESERVED EXTENSION POINT.
 *
 * Not wired in yet — the base renderer currently renders directly to the
 * canvas (see Renderer.ts) which is the right call until there's an actual
 * visual need (bloom for neon signage at night, vignette for photo mode,
 * chromatic aberration for speed effects, etc). Adding a full
 * EffectComposer pipeline before that point just costs frame time for
 * nothing.
 *
 * Intended shape when implemented:
 *
 *   import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
 *   import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
 *   import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
 *
 * class PostProcessing {
 *   private composer: EffectComposer;
 *   constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) { ... }
 *   addBloomPass(options): void { ... }
 *   addVignettePass(options): void { ... }   // used by PhotoMode.ts
 *   render(deltaSeconds: number): void { this.composer.render(deltaSeconds); }
 *   resize(width: number, height: number): void { ... }
 * }
 *
 * Game.ts would call postProcessing.render() instead of renderer.render()
 * once this exists, gated behind a config flag so low-end devices can
 * fall back to the plain renderer path.
 */
export interface IPostProcessing {
  render(deltaSeconds: number): void;
  resize(width: number, height: number): void;
  dispose(): void;
}
