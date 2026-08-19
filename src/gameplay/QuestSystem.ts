/**
 * QuestSystem
 * ------------
 * RESERVED EXTENSION POINT. Intended data shape: quests as a stage graph
 * (id -> { description, objectives, nextStageId }), persisted via
 * SaveManager, emitting "quest:updated" on stage transitions for QuestUI
 * to render. NPCManager's DialogueSystem would trigger stage transitions
 * via quest-giver NPC interactions.
 */
export {};
