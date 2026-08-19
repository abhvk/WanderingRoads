/**
 * CharacterAnimator
 * -------------------
 * RESERVED EXTENSION POINT.
 *
 * Bridges TraversalSystem state (see character:traversalStateChanged
 * EventBus event) + character velocity into AnimationController state
 * names. Kept as a separate class from AnimationController itself so the
 * "what animation state should play" decision logic (this file) is
 * decoupled from "how do we actually crossfade animation clips"
 * (AnimationController) — the latter depends on the model/rig, the former
 * doesn't.
 */
import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";
import type { IAnimationController } from "./AnimationController";

export class CharacterAnimator {
  constructor(private readonly eventBus: EventBus<GameEventMap>, private readonly animationController: IAnimationController) {
    eventBus.on("character:traversalStateChanged", ({ current }) => {
      const stateMap: Record<string, string> = {
        ground: "idle", // refine to idle/walk/run based on speed once real clips exist
        stairs: "stairClimb",
        ladder: "ladderClimb"
      };
      this.animationController.playState(stateMap[current] ?? "idle");
    });
  }
}
