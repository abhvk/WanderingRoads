/**
 * RoadSegment / RoadNetwork
 * ---------------------------
 * A road is a polyline of world-space points (already terrain-following,
 * see RoadGenerator) plus metadata. RoadNetwork is the graph of segments +
 * junction nodes so roads connect consistently across chunk boundaries
 * (each segment knows its neighbors, independent of which chunk generated
 * it).
 */
export interface RoadPoint {
  x: number;
  y: number;
  z: number;
}

export interface RoadSegment {
  id: string;
  points: RoadPoint[]; // terrain-following polyline, already smoothed
  width: number;
  startNodeId: string;
  endNodeId: string;
}

export interface RoadNode {
  id: string;
  position: RoadPoint;
  connectedSegmentIds: string[];
}

export class RoadNetwork {
  private nodes = new Map<string, RoadNode>();
  private segments = new Map<string, RoadSegment>();

  addNode(node: RoadNode): void {
    this.nodes.set(node.id, node);
  }

  addSegment(segment: RoadSegment): void {
    this.segments.set(segment.id, segment);
    this.nodes.get(segment.startNodeId)?.connectedSegmentIds.push(segment.id);
    this.nodes.get(segment.endNodeId)?.connectedSegmentIds.push(segment.id);
  }

  getNode(id: string): RoadNode | undefined {
    return this.nodes.get(id);
  }

  getSegment(id: string): RoadSegment | undefined {
    return this.segments.get(id);
  }

  getAllSegments(): RoadSegment[] {
    return Array.from(this.segments.values());
  }

  /** Finds the nearest point on any road segment to a given world position (for road-snapping / AI). */
  findNearestPoint(worldX: number, worldZ: number): { point: RoadPoint; segmentId: string; distance: number } | null {
    let best: { point: RoadPoint; segmentId: string; distance: number } | null = null;

    for (const segment of this.segments.values()) {
      for (const point of segment.points) {
        const dx = point.x - worldX;
        const dz = point.z - worldZ;
        const distance = Math.sqrt(dx * dx + dz * dz);
        if (!best || distance < best.distance) {
          best = { point, segmentId: segment.id, distance };
        }
      }
    }

    return best;
  }
}
