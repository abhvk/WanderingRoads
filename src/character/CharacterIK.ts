/**
 * CharacterIK
 * ------------
 * RESERVED EXTENSION POINT.
 *
 * Placeholder for foot-IK (planting feet correctly on sloped/stepped
 * terrain) and look-at IK (head/spine tracking toward interaction targets
 * or dialogue partners). Both require a rigged model with an IK-capable
 * skeleton, which doesn't exist yet (see Character.ts's placeholder
 * capsule mesh). Depends on AnimationController existing first.
 */
export interface ICharacterIK {
  updateFootIK(deltaSeconds: number): void;
  updateLookAtIK(targetWorldPosition: { x: number; y: number; z: number } | null, deltaSeconds: number): void;
}
