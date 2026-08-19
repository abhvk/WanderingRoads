/**
 * environment/AmbientLightController
 * --------------------------------------
 * NOTE: rendering/Lighting.ts already owns a THREE.HemisphereLight
 * (`hemi`) updated each frame from sunHeightFactor. This file is reserved
 * only if ambient lighting needs to become biome-aware (tinting ambient
 * color by BiomeDefinition.ambientColor, which already exists as biome
 * data in data/BiomeData.ts but isn't yet consumed anywhere) — that's the
 * concrete next step here.
 */
export {};
