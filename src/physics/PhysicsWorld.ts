import RAPIER from "@dimforge/rapier3d-compat";
import type { GameConfig } from "@core/GameConfig";

/**
 * PhysicsWorld
 * -------------
 * Owns the Rapier physics world. Rapier's WASM module needs an async init
 * step, so this class exposes a static `create()` factory rather than a
 * constructor. Every other physics-related class (VehiclePhysics,
 * PhysicsBody, RaycastSystem) receives the already-initialized `world`
 * instance rather than importing RAPIER directly.
 */
export class PhysicsWorld {
  /** Shared event queue, drained by TriggerSystem after each step. */
  readonly eventQueue: RAPIER.EventQueue;

  private constructor(
    readonly RAPIER: typeof RAPIER,
    readonly world: RAPIER.World
  ) {
    this.eventQueue = new RAPIER.EventQueue(true);
  }

  static async create(config: GameConfig["physics"]): Promise<PhysicsWorld> {
    await RAPIER.init();
    const world = new RAPIER.World(config.gravity);
    world.timestep = config.fixedTimeStepSeconds;
    return new PhysicsWorld(RAPIER, world);
  }

  /** Steps the simulation once, populating `eventQueue` for TriggerSystem to drain. */
  step(): void {
    this.world.step(this.eventQueue);
  }

  createRigidBody(desc: RAPIER.RigidBodyDesc): RAPIER.RigidBody {
    return this.world.createRigidBody(desc);
  }

  createCollider(desc: RAPIER.ColliderDesc, parent?: RAPIER.RigidBody): RAPIER.Collider {
    return this.world.createCollider(desc, parent);
  }

  removeRigidBody(body: RAPIER.RigidBody): void {
    this.world.removeRigidBody(body);
  }

  dispose(): void {
    this.world.free();
  }
}
