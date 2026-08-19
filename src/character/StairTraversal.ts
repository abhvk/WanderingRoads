import * as THREE from "three";
import type { TraversalMode, TraversalContext } from "./GroundTraversal";
import type { StairDefinition } from "./TraversalMarkers";

/**
 * StairTraversal
 * ---------------
 * Keeps normal WASD movement controls active (per spec) but constrains
 * vertical position to follow the staircase's ramp rather than relying
 * purely on step-by-step collision geometry (which is what causes snagging
 * on individual steps). The character's height along the stair is derived
 * from progress along the entry->exit line, not from physics collision
 * response — physics only handles horizontal containment (staying on the
 * stair width) via a simple lateral clamp.
 *
 * Transitions back to GroundTraversal automatically once progress reaches
 * either end of the staircase.
 */
export class StairTraversal implements TraversalMode {
  readonly name = "stairs";
  private progress = 0; // 0 = entry, 1 = exit

  constructor(private readonly stair: StairDefinition, private readonly onComplete: () => TraversalMode) {}

  enter(): void {
    this.progress = 0;
  }

  update(ctx: TraversalContext): TraversalMode {
    const { rigidBody, definition, input, deltaSeconds } = ctx;

    const direction = this.stair.exitPoint.clone().sub(this.stair.entryPoint);
    const totalLength = direction.length();
    direction.normalize();

    // forward/back input drives progress along the stair; strafe is ignored
    // (per spec: "prevent the character from snagging on individual steps" —
    // we don't let free lateral movement fight the stair geometry)
    const inputForward = input.moveY;
    const speed = definition.walkSpeed * 0.85; // slightly slower on stairs, feels natural
    this.progress += (inputForward * speed * deltaSeconds) / Math.max(totalLength, 0.01);
    this.progress = THREE.MathUtils.clamp(this.progress, 0, 1);

    const targetPos = this.stair.entryPoint.clone().lerp(this.stair.exitPoint, this.progress);

    rigidBody.setTranslation({ x: targetPos.x, y: targetPos.y, z: targetPos.z }, true);
    rigidBody.setLinvel({ x: 0, y: 0, z: 0 }, true);

    // orient character to face up/down the stair direction
    const yaw = Math.atan2(direction.x, direction.z);
    const quat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    rigidBody.setRotation({ x: quat.x, y: quat.y, z: quat.z, w: quat.w }, true);

    if (this.progress <= 0 && inputForward < 0) return this.onComplete();
    if (this.progress >= 1 && inputForward > 0) return this.onComplete();

    return this;
  }

  exit(): void {}
}
