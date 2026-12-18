import * as THREE from "three";

/**
 * MaterialFactory
 * ---------------
 * Shared material helpers so placeholder meshes stay visually consistent.
 * Real art pipeline can replace these later without touching game code.
 */
export class MaterialFactory {
  private static cache = new Map<string, THREE.Material>();

  static prop(color: number, roughness = 0.8, metalness = 0.05): THREE.MeshStandardMaterial {
    const key = `prop_${color}_${roughness}_${metalness}`;
    let mat = this.cache.get(key) as THREE.MeshStandardMaterial | undefined;
    if (!mat) {
      mat = new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness
      });
      this.cache.set(key, mat);
    }
    return mat;
  }

  static ground(color = 0x6b7a4e): THREE.MeshStandardMaterial {
    return this.prop(color, 0.95, 0.0);
  }

  static vehicleBody(color: number): THREE.MeshStandardMaterial {
    return this.prop(color, 0.45, 0.35);
  }

  static vehicleGlass(): THREE.MeshStandardMaterial {
    return this.prop(0x88aacc, 0.1, 0.8);
  }

  static disposeAll(): void {
    for (const mat of this.cache.values()) {
      mat.dispose();
    }
    this.cache.clear();
  }
}
