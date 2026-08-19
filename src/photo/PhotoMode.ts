/**
 * PhotoMode
 * ----------
 * RESERVED EXTENSION POINT.
 *
 * Triggered by InputActionState.photoMode, GameState.mode would switch to
 * "photo-mode", pausing gameplay/physics updates (but not rendering) and
 * handing camera control to PhotoCamera (free-fly instead of
 * follow-camera). Depends on PostProcessing.ts existing for the
 * vignette/DoF/filter effects PhotoEffects.ts would apply — see
 * rendering/PostProcessing.ts's reserved extension notes.
 */
export interface IPhotoMode {
  enter(): void;
  exit(): void;
  isActive: boolean;
}
