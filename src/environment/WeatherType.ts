/**
 * WeatherType
 * ------------
 * Data shape for a weather condition, referenced by id from
 * BiomeDefinition.weather.probabilities (e.g. "clear", "rain",
 * "dust_storm", "overcast", "wind", "snow" — all already used as biome
 * probability keys in data/BiomeData.ts).
 */
export interface WeatherTypeDefinition {
  id: string;
  displayName: string;
  fogDensityMultiplier: number;
  tractionMultiplier: number; // affects VehiclePhysics.traction via Vehicle.stats once wired
  particleEffect: "rain" | "dust" | "snow" | "none";
}
