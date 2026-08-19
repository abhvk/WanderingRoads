/**
 * audio/AudioBus
 * -----------------
 * NOTE: core/AudioManager.ts currently implements per-bus volume tracking
 * directly (busVolumes map + setBusVolume/getBusVolume). This file is
 * reserved for promoting that into a proper AudioBus class (with fade
 * in/out, mute, ducking-other-buses-when-dialogue-plays) if/when bus
 * behavior needs to grow beyond a flat volume multiplier.
 */
export {};
