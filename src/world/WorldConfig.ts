/**
 * WorldConfig
 * ------------
 * Slice of GameConfig relevant to world generation, re-exported with a
 * dedicated type so world/* files don't need to import the entire
 * GameConfig shape.
 */
export interface WorldConfig {
  chunkSize: number;
  viewDistanceChunks: number;
  unloadDistanceChunks: number;
  terrainResolution: number;
}
