/**
 * SoundEffectManager
 * --------------------
 * RESERVED EXTENSION POINT. Intended central one-shot SFX trigger point
 * (footsteps by surface type, UI clicks, collection pickups, vehicle
 * collision impacts) so gameplay code calls
 * `soundEffectManager.play("footstep_desert")` instead of touching
 * AudioManager/Howler directly, keeping surface/context -> sound-id mapping
 * in one place.
 */
export {};
