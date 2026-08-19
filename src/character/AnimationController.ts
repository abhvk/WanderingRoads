/**
 * AnimationController
 * ----------------------
 * RESERVED EXTENSION POINT.
 *
 * Currently the character uses placeholder capsule geometry with no
 * skeletal animation. Once a rigged GLB character model exists, this class
 * should own a THREE.AnimationMixer and expose named state transitions
 * (idle/walk/run/jump/stairUp/stairDown/ladderClimb/enterVehicle/
 * exitVehicle) that CharacterAnimator drives based on
 * TraversalSystem.activeModeName + velocity magnitude.
 *
 * Intended shape:
 *
 *   class AnimationController {
 *     constructor(mixer: THREE.AnimationMixer, clips: Record<string, THREE.AnimationClip>) {}
 *     playState(state: string, crossfadeSeconds = 0.2): void { ... }
 *     update(deltaSeconds: number): void { this.mixer.update(deltaSeconds); }
 *   }
 */
export interface IAnimationController {
  playState(state: string, crossfadeSeconds?: number): void;
  update(deltaSeconds: number): void;
}
