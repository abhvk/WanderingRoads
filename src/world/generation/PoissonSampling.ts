import { SeededRandom } from "./SeededRandom";

/**
 * PoissonSampling
 * ----------------
 * Simple dart-throwing approximation of Poisson-disc sampling (not the full
 * Bridson algorithm — good enough for per-chunk prop/vegetation scattering
 * and much cheaper). Guarantees a minimum spacing between points so trees,
 * rocks, and buildings don't overlap or clump unnaturally.
 *
 * Used by: VegetationGenerator, PropGenerator, LandmarkGenerator,
 * SettlementGenerator.
 */
export interface SamplePoint {
  x: number;
  z: number;
}

export function sampleDartThrowing(
  rng: SeededRandom,
  width: number,
  depth: number,
  minDistance: number,
  maxAttempts = 30,
  maxPoints = 200
): SamplePoint[] {
  const points: SamplePoint[] = [];
  const minDistSq = minDistance * minDistance;

  let attempts = 0;
  while (points.length < maxPoints && attempts < maxAttempts * maxPoints) {
    attempts++;
    const candidate: SamplePoint = {
      x: rng.range(0, width),
      z: rng.range(0, depth)
    };

    let valid = true;
    for (const p of points) {
      const dx = p.x - candidate.x;
      const dz = p.z - candidate.z;
      if (dx * dx + dz * dz < minDistSq) {
        valid = false;
        break;
      }
    }

    if (valid) points.push(candidate);
  }

  return points;
}
