import * as THREE from "three";

/**
 * VectorUtils
 * ------------
 * Small THREE.Vector3 helpers used across systems that don't warrant
 * importing all of three's math module directly at every call site.
 */
export function horizontalDistance(a: THREE.Vector3, b: THREE.Vector3): number {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

export function flattenY(v: THREE.Vector3): THREE.Vector3 {
  return new THREE.Vector3(v.x, 0, v.z);
}

export function yawFromDirection(dir: THREE.Vector3): number {
  return Math.atan2(dir.x, dir.z);
}
