import { Howl, Howler } from "howler";

/**
 * AudioManager
 * -------------
 * Central Howler.js-backed audio system with named buses (music, sfx,
 * ambience, radio) so each can have independent volume control — see
 * audio/AudioBus.ts for the per-bus volume wrapper this class creates one
 * of per bus. Individual one-shot/looping sound playback is exposed
 * generically here; higher-level systems (VehicleAudio, MusicSystem,
 * RadioSystem, AmbientAudio, SoundEffectManager) build on this rather than
 * calling Howler directly, so a future swap to the Web Audio API directly
 * (for finer-grained control, e.g. engine pitch shifting) only touches this
 * file.
 */
export type AudioBusName = "music" | "sfx" | "ambience" | "radio";

export class AudioManager {
  private busVolumes: Record<AudioBusName, number> = { music: 0.6, sfx: 0.8, ambience: 0.5, radio: 0.6 };
  private sounds = new Map<string, Howl>();

  setMasterVolume(volume: number): void {
    Howler.volume(volume);
  }

  setBusVolume(bus: AudioBusName, volume: number): void {
    this.busVolumes[bus] = volume;
  }

  getBusVolume(bus: AudioBusName): number {
    return this.busVolumes[bus];
  }

  loadSound(id: string, url: string, bus: AudioBusName, loop = false): Howl {
    if (this.sounds.has(id)) return this.sounds.get(id)!;
    const howl = new Howl({ src: [url], loop, volume: this.busVolumes[bus] });
    this.sounds.set(id, howl);
    return howl;
  }

  play(id: string): number | undefined {
    return this.sounds.get(id)?.play();
  }

  stop(id: string): void {
    this.sounds.get(id)?.stop();
  }

  setVolume(id: string, volume: number): void {
    this.sounds.get(id)?.volume(volume);
  }

  dispose(): void {
    for (const sound of this.sounds.values()) sound.unload();
    this.sounds.clear();
  }
}
