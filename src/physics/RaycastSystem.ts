import RAPIER from "@dimforge/rapier3d-compat";
import type { PhysicsWorld } from "./PhysicsWorld";

/**
 * RaycastSystem
 * --------------
 * Centralized raycast helpers used by: vehicle suspension (ground contact
 * per wheel), character ground-check, interaction targeting (what's the
 * player looking at), and stair/ladder detection. Keeping this in one place
 * avoids every consumer re-deriving RAPIER.Ray boilerplate.
 */
export interface RaycastHit {
  distance: number;
  point: { x: number; y: number; z: number };
  normal: { x: number; y: number; z: number };
  colliderHandle: number;
}

export class RaycastSystem {
  constructor(private readonly physicsWorld: PhysicsWorld) {}

  castRay(
    origin: { x: number; y: number; z: number },
    direction: { x: number; y: number; z: number },
    maxDistance: number,
    interactionGroups?: number,
    excludeCollider?: RAPIER.Collider
  ): RaycastHit | null {
    const ray = new RAPIER.Ray(origin, direction);
    const hit = this.physicsWorld.world.castRayAndGetNormal(
      ray,
      maxDistance,
      true,
      undefined,
      interactionGroups,
      excludeCollider,
      undefined
    );
    if (!hit) return null;

    const point = ray.pointAt(hit.timeOfImpact);
    return {
      distance: hit.timeOfImpact,
      point: { x: point.x, y: point.y, z: point.z },
      normal: { x: hit.normal.x, y: hit.normal.y, z: hit.normal.z },
      colliderHandle: hit.collider.handle
    };
  }

  /** Convenience: straight-down raycast, used for ground snapping / wheel suspension. */
  castDown(origin: { x: number; y: number; z: number }, maxDistance: number, interactionGroups?: number): RaycastHit | null {
    return this.castRay(origin, { x: 0, y: -1, z: 0 }, maxDistance, interactionGroups);
  }
}
