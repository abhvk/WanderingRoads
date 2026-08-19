import * as THREE from "three";
import type { TraversalMode, TraversalContext } from "./GroundTraversal";
import type { LadderDefinition } from "./TraversalMarkers";

/**
 * LadderTraversal
 * -----------------
 * Dedicated climbing state, per spec: "Do not make ladder climbing part of
 * the normal walking controller as a collection of special-case if
 * statements." While active, normal ground movement is fully disabled;
 * only vertical climb input (moveY) is read, and the character is aligned
 * flush to the ladder's world transform (rotationY) so it doesn't drift off
 * the rungs sideways.
 *
 * Exits automatically at LADDER_TOP or LADDER_BOTTOM depending on climb
 * direction, per spec ("stopping at top", "stopping at bottom").
 */
export class LadderTraversal implements TraversalMode {
  readonly name = "ladder";
  private heightProgress = 0; // 0 = bottom, 1 = top

  constructor(private readonly ladder: LadderDefinition, private readonly onExit: (atTop: boolean) => TraversalMode, startAtBottom: boolean) {
    this.heightProgress = startAtBottom ? 0 : 1;
  }

  enter(ctx: TraversalContext): void {
    // zero out gravity-driven velocity so the character doesn't slide down on entry
    ctx.rigidBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
    ctx.rigidBody.setGravityScale(0, true);
  }

  update(ctx: TraversalContext): TraversalMode {
    const { rigidBody, definition, input, deltaSeconds } = ctx;

    const climbInput = input.moveY; // forward = up, back = down (feels natural facing the ladder)
    this.heightProgress += (climbInput * definition.ladderClimbSpeed * deltaSeconds) / Math.max(this.ladder.height, 0.01);
    this.heightProgress = THREE.MathUtils.clamp(this.heightProgress, 0, 1);

    const targetPos = this.ladder.bottomPoint.clone().lerp(this.ladder.topPoint, this.heightProgress);
    rigidBody.setTranslation({ x: targetPos.x, y: targetPos.y, z: targetPos.z }, true);
    rigidBody.setLinvel({ x: 0, y: 0, z: 0 }, true);

    const quat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.ladder.rotationY);
    rigidBody.setRotation({ x: quat.x, y: quat.y, z: quat.z, w: quat.w }, true);

    // explicit exit also allowed via interact (e.g. stepping off mid-climb onto a landing)
    if (this.heightProgress >= 1 && climbInput > 0) return this.onExit(true);
    if (this.heightProgress <= 0 && climbInput < 0) return this.onExit(false);
    if (input.interact) return this.onExit(this.heightProgress > 0.5);

    return this;
  }

  exit(ctx: TraversalContext): void {
    ctx.rigidBody.setGravityScale(1, true);
  }
}
