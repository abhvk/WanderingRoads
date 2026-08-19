/**
 * MathUtils
 * ----------
 * General-purpose math helpers not specific to world generation (see
 * world/generation/GenerationUtils.ts for that domain's helpers — kept
 * separate so utils/ stays generation-agnostic and reusable by UI/gameplay
 * code too).
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function inverseLerp(a: number, b: number, value: number): number {
  return a === b ? 0 : (value - a) / (b - a);
}

export function degToRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function radToDeg(radians: number): number {
  return (radians * 180) / Math.PI;
}

/** Exponential smoothing factor for frame-rate-independent lerping: `current += (target - current) * dampen(speed, dt)`. */
export function dampT(speed: number, deltaSeconds: number): number {
  return 1 - Math.exp(-speed * deltaSeconds);
}
