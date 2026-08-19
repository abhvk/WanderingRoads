/**
 * DiscoverySystem
 * -----------------
 * RESERVED EXTENSION POINT. Intended to listen for player proximity to
 * landmarks/locations registered in ChunkObjectRegistry and emit
 * "discovery:made" the first time each is encountered, persisting the
 * discovered-id set via SaveManager so discoveries don't re-trigger.
 */
export {};
