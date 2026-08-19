/**
 * gameplay/InteractionSystem
 * -----------------------------
 * NOTE: the actual interaction-proximity implementation lives in
 * character/InteractionSystem.ts (it needs direct access to the player
 * Character's position each frame, so it's colocated with character/ per
 * the "reusable components" guidance rather than duplicated here). This
 * file is reserved for gameplay-rule-level interaction concerns layered on
 * top of that — e.g. quest-gating which interactions are currently valid —
 * once QuestSystem exists.
 */
export {};
