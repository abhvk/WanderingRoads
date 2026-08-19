/**
 * npc/Settlement
 * -----------------
 * NOTE: this is intentionally a thin re-export point. The canonical
 * Settlement runtime type lives in locations/Settlement.ts (a settlement is
 * fundamentally a location); this file is reserved for NPC-specific
 * settlement queries (e.g. "which NPCs currently live/work here") once
 * NPCManager exists, to avoid locations/Settlement.ts needing to import
 * from npc/ and creating a circular dependency.
 */
export {};
