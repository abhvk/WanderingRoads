/**
 * WeatherSystem
 * --------------
 * RESERVED EXTENSION POINT. Intended to pick a WeatherTypeDefinition using
 * BiomeManager.getBiomeAt(playerPosition).weather.probabilities (already
 * data-driven per biome — see data/BiomeData.ts), transition smoothly via
 * WeatherTransition.ts, and emit "weather:changed" for FogController /
 * particle systems (Rain.ts / DustStorm.ts / FogWeather.ts) to react to.
 */
export {};
