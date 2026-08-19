/**
 * WorldStreaming
 * ---------------
 * RESERVED EXTENSION POINT.
 *
 * ChunkManager currently generates chunks synchronously on the main thread
 * (see ChunkManager.loadChunk). That's fine at the current chunk
 * size/resolution/view-distance, but the moment generation cost grows
 * (larger view distance, buildings, road network solving, dense
 * vegetation), it will cause visible frame hitches when new chunks stream
 * in during driving.
 *
 * Plan when needed: move TerrainGenerator + VegetationGenerator (and later
 * RoadGenerator / BuildingGenerator) invocation into a Web Worker pool.
 * Workers can't touch THREE.js objects or Rapier directly, so the worker
 * would compute raw data (heightfield Float32Array, vegetation instance
 * transforms, road polylines) and post it back to the main thread, which
 * then does the cheap step of building THREE meshes / Rapier colliders from
 * that data. ChunkManager's public API (`update(playerX, playerZ)`) should
 * NOT need to change — only its internal loadChunk() implementation swaps
 * from synchronous to a queued/async request against this module.
 */
export interface IWorldStreaming {
  requestChunk(chunkX: number, chunkZ: number): Promise<{ heights: Float32Array }>;
  cancelPending(chunkX: number, chunkZ: number): void;
}
