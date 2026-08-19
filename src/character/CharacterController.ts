import type { Character } from "./Character";
import type { TraversalSystem } from "./TraversalSystem";
import type { InputManager } from "@core/InputManager";
import type { ThirdPersonCamera } from "./ThirdPersonCamera";
import { resolveCharacterInput } from "./CharacterInput";

/**
 * CharacterController
 * ---------------------
 * Character
 *    │
 *    ↓
 * CharacterController
 *    │
 *    ↓
 * TraversalSystem
 *    ├── Ground
 *    ├── Stairs
 *    └── Ladder
 *
 * Per-frame orchestration only: reads InputManager, feeds it (plus camera
 * yaw for camera-relative movement) into TraversalSystem.update(), and
 * applies mouse look to the third-person camera. Contains NO stair/ladder
 * logic itself — that all lives in TraversalSystem + its TraversalModes,
 * per the architecture requirement.
 */
export class CharacterController {
  constructor(
    private readonly character: Character,
    private readonly traversalSystem: TraversalSystem,
    private readonly inputManager: InputManager,
    private readonly camera: ThirdPersonCamera
  ) {}

  update(deltaSeconds: number): void {
    const state = this.inputManager.state;
    this.camera.applyLook(state.lookX, state.lookY);

    this.traversalSystem.update(this.character.rigidBody, this.character.definition, state, this.camera.cameraYaw, deltaSeconds);

    this.camera.update(this.character, deltaSeconds);
  }

  /** Exposed for Game.ts to check on vehicle-entry input without duplicating input resolution. */
  get wantsEnterVehicle(): boolean {
    return resolveCharacterInput(this.inputManager.state).wantsEnterVehicle;
  }
}
