import * as THREE from "three";
import type { HeightmapGenerator } from "./HeightmapGenerator";
import type { RoadPoint, RoadSegment } from "./RoadNetwork";
import { MaterialFactory } from "@rendering/MaterialFactory";

/**
 * RoadGenerator
 * --------------
 * Builds terrain-following road geometry between two world-space anchor
 * points. This is a practical, deterministic spline-follow implementation
 * rather than a full point-of-interest path-planner: given a start and end
 * anchor (e.g. two settlement centers, computed elsewhere by
 * SettlementGenerator / LandmarkGenerator), it walks toward the target in
 * fixed-length steps, gently steering to avoid extremely sharp turns and
 * sampling terrain height at each step so the road hugs the ground.
 *
 * Extension: swap the straight-line steering below for A* over a coarse
 * navigation grid once settlements/landmarks need genuinely winding,
 * obstacle-avoiding routes.
 */
export class RoadGenerator {
  constructor(private readonly heightmap: HeightmapGenerator) {}

  generateSegment(
    id: string,
    startNodeId: string,
    endNodeId: string,
    start: { x: number; z: number },
    end: { x: number; z: number },
    width = 8,
    stepLength = 12,
    maxTurnRadians = Math.PI / 6
  ): RoadSegment {
    const points: RoadPoint[] = [];
    let current = { x: start.x, z: start.z };
    let heading = Math.atan2(end.z - start.z, end.x - start.x);

    points.push({ x: current.x, y: this.heightmap.getHeightAt(current.x, current.z) + 0.15, z: current.z });

    const totalDistance = Math.hypot(end.x - start.x, end.z - start.z);
    const steps = Math.max(2, Math.floor(totalDistance / stepLength));

    for (let i = 0; i < steps; i++) {
      const desiredHeading = Math.atan2(end.z - current.z, end.x - current.x);
      let headingDiff = desiredHeading - heading;
      headingDiff = Math.atan2(Math.sin(headingDiff), Math.cos(headingDiff));
      headingDiff = Math.max(-maxTurnRadians, Math.min(maxTurnRadians, headingDiff));
      heading += headingDiff;

      current = {
        x: current.x + Math.cos(heading) * stepLength,
        z: current.z + Math.sin(heading) * stepLength
      };

      points.push({ x: current.x, y: this.heightmap.getHeightAt(current.x, current.z) + 0.15, z: current.z });
    }

    points.push({ x: end.x, y: this.heightmap.getHeightAt(end.x, end.z) + 0.15, z: end.z });

    return { id, points, width, startNodeId, endNodeId };
  }

  /** Builds a flat ribbon mesh following a road segment's polyline. */
  buildMesh(segment: RoadSegment): THREE.Mesh {
    const vertices: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i < segment.points.length; i++) {
      const p = segment.points[i];
      const next = segment.points[Math.min(i + 1, segment.points.length - 1)];
      const dir = new THREE.Vector3(next.x - p.x, 0, next.z - p.z).normalize();
      const side = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(segment.width / 2);

      vertices.push(p.x - side.x, p.y, p.z - side.z);
      vertices.push(p.x + side.x, p.y, p.z + side.z);

      if (i < segment.points.length - 1) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const material = MaterialFactory.terrain(0x3a3a3f, 0.9);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.receiveShadow = true;
    mesh.name = `Road[${segment.id}]`;
    return mesh;
  }
}
