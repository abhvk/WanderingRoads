/**
 * Rain
 * -----
 * RESERVED EXTENSION POINT. Intended GPU-instanced particle effect
 * (falling rain streaks) toggled by WeatherSystem, likely using
 * THREE.Points with a custom shader for performance at scale — see
 * rendering/InstancingManager.ts for the instancing pattern this should
 * follow architecturally, though particles need their own approach (points
 * or a shader-driven quad billboard) rather than InstancedMesh.
 */
export {};
