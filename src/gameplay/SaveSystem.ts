/**
 * gameplay/SaveSystem
 * ----------------------
 * NOTE: SaveManager (save/SaveManager.ts) owns the actual save/load
 * mechanics (storage adapter + serialization). This file is reserved for
 * the gameplay-level "what triggers a save" policy layer — autosave
 * timers/triggers (entering a settlement, completing a quest stage,
 * periodic interval) — once those hooks are needed. Game.ts currently
 * calls SaveManager directly for a manual save action.
 */
export {};
