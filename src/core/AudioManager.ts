/**
 * AudioManager
 * -------------
 * Stub audio system. Real Howler-backed implementation can replace this
 * later without changing call sites. Currently a silent no-op so the game
 * boots without the howler dependency.
 */
export type AudioBusName = "music" | "sfx" | "ambience" | "radio";

export class AudioManager {
  private busVolumes: Record<AudioBusName, number> = { music: 0.6, sfx: 0.8, ambience: 0.5, radio: 0.6 };

  setMasterVolume(_volume: number): void {}

  setBusVolume(bus: AudioBusName, volume: number): void {
    this.busVolumes[bus] = volume;
  }

  getBusVolume(bus: AudioBusName): number {
    return this.busVolumes[bus];
  }

  loadSound(_id: string, _url: string, _bus: AudioBusName, _loop = false): { play: () => void; stop: () => void } {
    return { play: () => {}, stop: () => {} };
  }

  play(_id: string): void {}

  stop(_id: string): void {}

  dispose(): void {}
}
