import * as THREE from "three";

/**
 * DisposeUtils
 * -------------
 * Thin re-export of the disposal helper from GeometryUtils.ts under a name
 * that's easier to find when the concern is "cleaning up," not
 * "constructing geometry." Kept as a distinct file per the filesystem spec
 * rather than merged into GeometryUtils.ts.
 */
export { disposeObject3D } from "./GeometryUtils";

export function disposeMaterial(material: THREE.Material | THREE.Material[]): void {
  const materials = Array.isArray(material) ? material : [material];
  for (const mat of materials) mat.dispose();
}
