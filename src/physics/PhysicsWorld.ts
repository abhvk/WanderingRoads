import RAPIER from "@dimforge/rapier3d-compat";
import type { GameConfig } from "@core/GameConfig";

/**
 * PhysicsWorld
 * ------------
 * Thin wrapper around Rapier World. Owns the single physics simulation
 * instance, exposes helpers for creating bodies/colliders, and runs the
 * fixed-step simulation. Game.ts calls step() from the fixed-step callback.
 */
export class PhysicsWorld {
  readonly RAPIER = RAPIER;
  readonly world: RAPIER.World;
  private eventQueue: RAPIER.EventQueue;

  private constructor(gravity: { x: number; y: number; z: number }) {
    this.world = new RAPIER.World(gravity);
    this.eventQueue = new RAPIER.EventQueue(true);
  }

  static async create(physicsConfig: GameConfig["physics"]): Promise<PhysicsWorld> {
    await RAPIER.init();
    const instance = new PhysicsWorld(physicsConfig.gravity);
    instance.world.timestep = physicsConfig.fixedTimeStepSeconds;
    return instance;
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

  removeCollider(collider: RAPIER.Collider): void {
    this.world.removeCollider(collider, true);
  }

  /** Advance the simulation by one fixed timestep. */
  step(): void {
    this.world.step(this.eventQueue);
  }

  /** Drain collision / trigger events for systems that need them. */
  drainEvents(onCollision?: (handle1: number, handle2: number, started: boolean) => void): void {
    this.eventQueue.drainCollisionEvents((h1, h2, started) => {
      onCollision?.(h1, h2, started);
    });
  }

  dispose(): void {
    this.eventQueue.free();
    this.world.free();
  }
}
