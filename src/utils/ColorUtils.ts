import * as THREE from "three";

/**
 * ColorUtils
 * -----------
 * Color blending/palette helpers, primarily for biome transition color
 * blending (BiomeManager.getBlendedBiomesAt + TerrainChunk vertex colors)
 * and time-of-day color lerps (Lighting.ts, Sky.ts).
 */
export function lerpColor(a: THREE.ColorRepresentation, b: THREE.ColorRepresentation, t: number): THREE.Color {
  return new THREE.Color(a).lerp(new THREE.Color(b), t);
}

export function hexToRgbNormalized(hex: number): { r: number; g: number; b: number } {
  const c = new THREE.Color(hex);
  return { r: c.r, g: c.g, b: c.b };
}
