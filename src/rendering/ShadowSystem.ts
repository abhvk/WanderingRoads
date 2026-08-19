/**
 * ShadowSystem
 * -------------
 * RESERVED EXTENSION POINT.
 *
 * Lighting.ts currently configures a single directional-light shadow camera
 * sized for the immediate play area (see shadow.camera.left/right/top/bottom
 * in Lighting.ts). That's sufficient for the current view distance.
 *
 * When view distance grows or the world needs consistent shadow quality
 * across a large streamed area, promote this file to a real cascaded
 * shadow map (CSM) system:
 *
 *   - Split the shadow camera frustum into 2-4 cascades based on camera
 *     distance from the player.
 *   - Re-fit each cascade's orthographic bounds every N frames as the
 *     player moves, rather than every frame (expensive).
 *   - Expose `registerCaster(object)` / `unregisterCaster(object)` so
 *     ChunkManager can opt terrain/building meshes in/out of shadow
 *     casting as chunks stream in and out.
 *
 * Interface future consumers should expect:
 */
export interface IShadowSystem {
  update(cameraPosition: { x: number; y: number; z: number }): void;
  registerCaster(objectUuid: string): void;
  unregisterCaster(objectUuid: string): void;
}
