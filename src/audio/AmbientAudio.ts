/**
 * AmbientAudio
 * -------------
 * RESERVED EXTENSION POINT. Intended to loop biome-appropriate ambience
 * (wind for desert/salt_flats, birds/rustling for forest, distant industrial
 * hum for abandoned_city) crossfaded as BiomeManager reports the player
 * crossing biome boundaries — reuses the same blended-biome lookup
 * (BiomeManager.getBlendedBiomesAt) that HeightmapGenerator uses for smooth
 * terrain transitions, applied to audio crossfade instead.
 */
export {};
