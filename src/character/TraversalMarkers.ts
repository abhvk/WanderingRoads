import * as THREE from "three";

/**
 * TraversalMarkers
 * ------------------
 * The shared metadata contract for vertical-access points, used by BOTH
 * procedurally generated buildings (BuildingGenerator, once implemented)
 * and imported GLTF/GLB buildings (via named empty objects in the model,
 * e.g. an Object3D named "STAIR_ENTRY_01"). TraversalSystem scans for
 * objects tagged with these types to know where stairs/ladders are and how
 * to align the character to them.
 *
 * For imported GLBs: place empty (no-geometry) Object3D nodes in the model
 * named with the pattern `${MarkerType}_${id}` — e.g. "LADDER_ENTRY_shed01"
 * — AssetManager.instantiateGLTF'd scenes are scanned for these names by
 * TraversalSystem.scanForMarkers().
 */
export type TraversalMarkerType = "STAIR_ENTRY" | "STAIR_EXIT" | "LADDER_ENTRY" | "LADDER_TOP" | "LADDER_BOTTOM";

export interface StairDefinition {
  id: string;
  type: "straight" | "l_shaped" | "u_shaped";
  position: THREE.Vector3;
  rotationY: number;
  height: number;
  width: number;
  floorFrom: number;
  floorTo: number;
  entryPoint: THREE.Vector3;
  exitPoint: THREE.Vector3;
  stepHeight: number;
}

export interface LadderDefinition {
  id: string;
  position: THREE.Vector3;
  rotationY: number; // faces outward from the wall the ladder is mounted on
  height: number;
  floorFrom: number;
  floorTo: number;
  bottomPoint: THREE.Vector3;
  topPoint: THREE.Vector3;
  climbSpeed: number;
}

/** Scans an instantiated GLTF scene graph for named traversal marker empties. */
export function scanForMarkers(root: THREE.Object3D): Map<TraversalMarkerType, THREE.Object3D[]> {
  const result = new Map<TraversalMarkerType, THREE.Object3D[]>();
  const markerTypes: TraversalMarkerType[] = ["STAIR_ENTRY", "STAIR_EXIT", "LADDER_ENTRY", "LADDER_TOP", "LADDER_BOTTOM"];

  root.traverse((obj) => {
    for (const type of markerTypes) {
      if (obj.name.startsWith(type)) {
        if (!result.has(type)) result.set(type, []);
        result.get(type)!.push(obj);
      }
    }
  });

  return result;
}
