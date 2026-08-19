/**
 * GenerationUtils
 * ----------------
 * Small shared math helpers used across terrain/road/building generation.
 */

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Remaps a value from one range to another. */
export function remap(value: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  const t = (value - inMin) / (inMax - inMin);
  return lerp(outMin, outMax, t);
}

/** World-space chunk coordinate -> chunk grid index. */
export function worldToChunkCoord(worldX: number, worldZ: number, chunkSize: number): { x: number; z: number } {
  return {
    x: Math.floor(worldX / chunkSize),
    z: Math.floor(worldZ / chunkSize)
  };
}
