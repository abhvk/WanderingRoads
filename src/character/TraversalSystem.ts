import * as THREE from "three";
import type RAPIER from "@dimforge/rapier3d-compat";
import type { InputActionState } from "@/input/InputBindings";
import type { CharacterDefinition } from "./CharacterDefinition";
import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";
import { GroundTraversal, type TraversalMode, type TraversalContext } from "./GroundTraversal";
import { StairTraversal } from "./StairTraversal";
import { LadderTraversal } from "./LadderTraversal";
import type { StairDefinition, LadderDefinition } from "./TraversalMarkers";

/**
 * TraversalSystem
 * -----------------
 * CharacterController
 *        │
 *        ↓
 *  TraversalSystem
 *        ├── GroundTraversal
 *        ├── StairTraversal
 *        └── LadderTraversal
 *
 * This is the reusable traversal architecture required by the master spec:
 * CharacterController never special-cases stairs/ladders directly — it just
 * calls `traversalSystem.update(...)` every frame and the currently-active
 * TraversalMode decides how to move the rigid body. Adding elevators,
 * ziplines, climbing, slopes, vaulting, or swimming later means writing a
 * new TraversalMode class and a registration method here — CharacterController
 * itself does not change.
 *
 * Proximity detection: rather than a full spatial index (overkill for the
 * number of stairs/ladders active near the player at once), this does a
 * simple linear distance check against currently-registered stairs/ladders
 * each frame. Registration/unregistration happens as chunks load/unload
 * (BuildingGenerator registers its stairs/ladders here when a building
 * chunk streams in, per its documented extension point).
 */
export class TraversalSystem {
  private currentMode: TraversalMode;
  private groundMode: GroundTraversal;

  private stairs: StairDefinition[] = [];
  private ladders: LadderDefinition[] = [];

  private readonly ladderInteractRadius = 1.2;
  private readonly stairEntryRadius = 1.5;

  constructor(private readonly eventBus: EventBus<GameEventMap>) {
    this.groundMode = new GroundTraversal();
    this.currentMode = this.groundMode;
  }

  registerStair(stair: StairDefinition): void {
    this.stairs.push(stair);
  }

  unregisterStairsForFloorRange(floorFrom: number, floorTo: number): void {
    this.stairs = this.stairs.filter((s) => !(s.floorFrom === floorFrom && s.floorTo === floorTo));
  }

  registerLadder(ladder: LadderDefinition): void {
    this.ladders.push(ladder);
  }

  unregisterLadder(id: string): void {
    this.ladders = this.ladders.filter((l) => l.id !== id);
  }

  get activeModeName(): string {
    return this.currentMode.name;
  }

  update(rigidBody: RAPIER.RigidBody, definition: CharacterDefinition, input: InputActionState, cameraYaw: number, deltaSeconds: number): void {
    const ctx: TraversalContext = { rigidBody, definition, input, cameraYaw, deltaSeconds };

    if (this.currentMode === this.groundMode) {
      this.updateGroundProximity(rigidBody, ctx);
    }

    const nextMode = this.currentMode.update(ctx);
    if (nextMode !== this.currentMode) {
      const previousName = this.currentMode.name;
      this.currentMode.exit(ctx);
      this.currentMode = nextMode;
      this.currentMode.enter(ctx);
      this.eventBus.emit("character:traversalStateChanged", { previous: previousName, current: nextMode.name });
    }
  }

  private updateGroundProximity(rigidBody: RAPIER.RigidBody, ctx: TraversalContext): void {
    const t = rigidBody.translation();
    const pos = new THREE.Vector3(t.x, t.y, t.z);

    let nearestLadder: LadderDefinition | null = null;
    let nearestLadderDist = Infinity;
    for (const ladder of this.ladders) {
      const dBottom = pos.distanceTo(ladder.bottomPoint);
      if (dBottom < this.ladderInteractRadius && dBottom < nearestLadderDist) {
        nearestLadder = ladder;
        nearestLadderDist = dBottom;
      }
      const dTop = pos.distanceTo(ladder.topPoint);
      if (dTop < this.ladderInteractRadius && dTop < nearestLadderDist) {
        nearestLadder = ladder;
        nearestLadderDist = dTop;
      }
    }

    if (nearestLadder) {
      const ladder = nearestLadder;
      const startAtBottom = pos.distanceTo(ladder.bottomPoint) < pos.distanceTo(ladder.topPoint);
      this.eventBus.emit("character:interactionAvailable", { interactionId: `ladder:${ladder.id}`, label: "Climb ladder" });
      this.groundMode.setNearbyLadder({
        position: startAtBottom ? ladder.bottomPoint : ladder.topPoint,
        onEnter: () =>
          new LadderTraversal(
            ladder,
            () => {
              this.eventBus.emit("character:interactionUsed", { interactionId: `ladder:${ladder.id}` });
              return this.groundMode;
            },
            startAtBottom
          )
      });
    } else {
      this.groundMode.setNearbyLadder(null);
    }

    this.groundMode.setActiveStairCheck(() => {
      for (const stair of this.stairs) {
        const distToEntry = pos.distanceTo(stair.entryPoint);
        const distToExit = pos.distanceTo(stair.exitPoint);
        if (distToEntry < this.stairEntryRadius || distToExit < this.stairEntryRadius) {
          return new StairTraversal(stair, () => this.groundMode);
        }
      }
      return null;
    });
  }
}
