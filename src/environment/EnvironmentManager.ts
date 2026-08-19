/**
 * environment/EnvironmentManager
 * ---------------------------------
 * NOTE: rendering/Environment.ts already composes Sky + Fog + Lighting
 * driven by TimeSystem — that's the "make the world look right for the
 * time of day" concern. This file is reserved for the gameplay-facing
 * environment concern: aggregating WeatherSystem + DayNightSystem into one
 * place Game.ts queries for gameplay effects (e.g. "is it currently
 * raining" affecting vehicle traction, once WeatherSystem exists).
 */
export {};
