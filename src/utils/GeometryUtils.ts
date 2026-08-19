import * as THREE from "three";

/**
 * GeometryUtils
 * --------------
 * Shared geometry-construction helpers. Currently a home for
 * ribbon-mesh-from-polyline (used by RoadGenerator.buildMesh — factored
 * here if a second consumer, e.g. a river/canyon-edge mesh, needs the same
 * technique).
 */
export function disposeObject3D(object: THREE.Object3D): void {
  object.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of materials) mat.dispose();
    }
  });
}
