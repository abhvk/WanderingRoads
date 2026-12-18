/**
 * CharacterDefinition
 * ---------------------
 * Data describing a character's movement capabilities. Kept minimal for
 * now (single playable character) but shaped so NPCs can reuse the same
 * CharacterController/TraversalSystem with different stats later.
 */
export interface CharacterDefinition {
  id: string;
  walkSpeed: number;
  runSpeed: number;
  jumpHeight: number;
  capsuleRadius: number;
  capsuleHeight: number;
  ladderClimbSpeed: number;
  stairStepHeight: number; // max step-up height treated as walkable, not a wall
  modelUrl: string | null;
}

export const DEFAULT_CHARACTER_DEFINITION: CharacterDefinition = {
  id: "player_default",
  walkSpeed: 4.0,
  runSpeed: 7.5,
  jumpHeight: 1.35,
  capsuleRadius: 0.35,
  capsuleHeight: 1.8,
  ladderClimbSpeed: 2.0,
  stairStepHeight: 0.35,
  modelUrl: null
};
