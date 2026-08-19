import { createNoise2D, type NoiseFunction2D } from "simplex-noise";
import { SeededRandom } from "./SeededRandom";

/**
 * Noise
 * ------
 * Deterministic 2D simplex noise wrapper with fractal (multi-octave) helpers.
 * TerrainGenerator layers several instances of this at different
 * frequencies/amplitudes (see HeightmapGenerator) to build elevation.
 */
export class Noise2D {
  private readonly fn: NoiseFunction2D;

  constructor(seed: number) {
    const rng = new SeededRandom(seed);
    this.fn = createNoise2D(() => rng.next());
  }

  /** Raw noise in roughly [-1, 1]. */
  get(x: number, y: number): number {
    return this.fn(x, y);
  }

  /** Fractal Brownian Motion: layered octaves for natural-looking terrain. */
  fbm(x: number, y: number, octaves = 4, lacunarity = 2, gain = 0.5): number {
    let amplitude = 1;
    let frequency = 1;
    let sum = 0;
    let maxAmplitude = 0;

    for (let i = 0; i < octaves; i++) {
      sum += this.fn(x * frequency, y * frequency) * amplitude;
      maxAmplitude += amplitude;
      amplitude *= gain;
      frequency *= lacunarity;
    }

    return sum / maxAmplitude; // normalized to [-1, 1]
  }

  /** Ridged noise (good for canyon/mountain ridgelines): 1 - |noise|. */
  ridged(x: number, y: number, octaves = 4): number {
    let amplitude = 1;
    let frequency = 1;
    let sum = 0;
    let maxAmplitude = 0;

    for (let i = 0; i < octaves; i++) {
      const n = 1 - Math.abs(this.fn(x * frequency, y * frequency));
      sum += n * n * amplitude;
      maxAmplitude += amplitude;
      amplitude *= 0.5;
      frequency *= 2;
    }

    return sum / maxAmplitude; // [0, 1]
  }
}
