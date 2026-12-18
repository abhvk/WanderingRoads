import * as THREE from "three";
import type RAPIER from "@dimforge/rapier3d-compat";
import type { InputActionState } from "@/input/InputBindings";
import type { CharacterDefinition } from "./CharacterDefinition";

/**
 * TraversalMode
 * --------------
 * Base interface every traversal strategy (Ground, Stairs, Ladder, and
 * later Elevator/Zipline/Climb/Slope/Vault/Swim) implements. TraversalSystem
 * holds "current mode" and delegates per-frame movement to it — this is the
 * reusable architecture the master spec asks for instead of special-case
 * `if` statements inside the walking controller.
 */
export interface TraversalContext {
  rigidBody: RAPIER.RigidBody;
  definition: CharacterDefinition;
  input: InputActionState;
  cameraYaw: number; // used to make movement camera-relative
  deltaSeconds: number;
}

export interface TraversalMode {
  readonly name: string;
  /** Called once when this mode becomes active. */
  enter(ctx: TraversalContext): void;
  /** Called once per frame while this mode is active. Returns the mode to transition to (itself if no change). */
  update(ctx: TraversalContext): TraversalMode;
  /** Called once when transitioning away from this mode. */
  exit(ctx: TraversalContext): void;
}

/**
 * GroundTraversal
 * ----------------
 * Standard walk/run/jump movement over the terrain/floor heightfield.
 * Detects nearby stair/ladder entry markers (registered separately via
 * TraversalSystem.registerStair/registerLadder) and transitions into
 * StairTraversal/LadderTraversal when the player is close enough and
 * presses interact (for ladders) or simply walks onto a stair volume
 * (for stairs — stairs should feel like a natural part of walking, not an
 * explicit interaction, per the spec's "preserve normal movement controls"
 * requirement).
 */
export class GroundTraversal implements TraversalMode {
  readonly name = "ground";

  private nearbyLadderEntry: { position: THREE.Vector3; onEnter: () => TraversalMode } | null = null;
  private activeStairCheck: (() => TraversalMode | null) | null = null;

  /** TraversalSystem wires these in based on proximity queries against registered stairs/ladders. */
  setNearbyLadder(check: { position: THREE.Vector3; onEnter: () => TraversalMode } | null): void {
    this.nearbyLadderEntry = check;
  }

  setActiveStairCheck(check: (() => TraversalMode | null) | null): void {
    this.activeStairCheck = check;
  }

  enter(): void {}

  update(ctx: TraversalContext): TraversalMode {
    const { rigidBody, definition, input, cameraYaw, deltaSeconds } = ctx;

    // stairs: automatic transition if standing on a registered stair volume
    if (this.activeStairCheck) {
      const stairMode = this.activeStairCheck();
      if (stairMode) return stairMode;
    }

    // ladders: explicit interact-to-climb, per spec ("show interaction prompt")
    if (this.nearbyLadderEntry && input.interact) {
      return this.nearbyLadderEntry.onEnter();
    }

    // Hold Shift (handbrake binding) to run while on foot
    const speed = input.handbrake ? definition.runSpeed : definition.walkSpeed;
    const moveVector = new THREE.Vector3(input.moveX, 0, -input.moveY);
    if (moveVector.lengthSq() > 0.0001) {
      moveVector.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraYaw);
    }

    const linvel = rigidBody.linvel();
    let newY = linvel.y;

    // Simple grounded check: if nearly zero vertical velocity and close to ground, allow jump
    if (input.jump && Math.abs(linvel.y) < 0.35) {
      newY = Math.sqrt(2 * 9.81 * definition.jumpHeight);
    }

    rigidBody.setLinvel(
      { x: moveVector.x * speed, y: newY, z: moveVector.z * speed },
      true
    );

    return this;
  }

  exit(): void {}
}
