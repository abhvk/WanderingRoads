/**
 * VehicleAudio
 * -------------
 * RESERVED EXTENSION POINT.
 *
 * Intended to own an engine-note Howler.js sound whose playbackRate/volume
 * is driven by VehiclePhysics.speedKph + throttle input each frame (pitch
 * rises with RPM-proxy = speed/gear-ish curve), plus one-shot SFX for
 * collisions (VehicleDamage "vehicle:damaged" listener) and
 * horn (InputActionState.honk). Depends on core/AudioManager existing
 * first — see audio/AudioManager.ts.
 */
export interface IVehicleAudio {
  update(speedKph: number, throttleMagnitude: number): void;
  playHorn(): void;
  playImpact(intensity: number): void;
  dispose(): void;
}
