import * as THREE from "three";

/**
 * MaterialFactory
 * ----------------
 * Central place to create materials so the whole game shares one visual
 * language (flat-shaded, low-poly, gently toon-shaded) instead of every
 * system picking its own MeshStandardMaterial defaults. Swap the
 * implementation here to re-skin the entire game's look.
 */
export class MaterialFactory {
  private static cache = new Map<string, THREE.Material>();

  /** Flat-shaded stylized material, cached by color+roughness key. */
  static terrain(color: THREE.ColorRepresentation, roughness = 0.95): THREE.MeshStandardMaterial {
    const key = `terrain:${color}:${roughness}`;
    if (!this.cache.has(key)) {
      this.cache.set(
        key,
        new THREE.MeshStandardMaterial({
          color,
          roughness,
          metalness: 0,
          flatShading: true
        })
      );
    }
    return this.cache.get(key) as THREE.MeshStandardMaterial;
  }

  static prop(color: THREE.ColorRepresentation, roughness = 0.8): THREE.MeshStandardMaterial {
    const key = `prop:${color}:${roughness}`;
    if (!this.cache.has(key)) {
      this.cache.set(key, new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.05, flatShading: true }));
    }
    return this.cache.get(key) as THREE.MeshStandardMaterial;
  }

  static vehiclePaint(color: THREE.ColorRepresentation): THREE.MeshStandardMaterial {
    const key = `paint:${color}`;
    if (!this.cache.has(key)) {
      this.cache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.6 }));
    }
    return this.cache.get(key) as THREE.MeshStandardMaterial;
  }

  static glass(): THREE.MeshStandardMaterial {
    const key = "glass";
    if (!this.cache.has(key)) {
      this.cache.set(
        key,
        new THREE.MeshStandardMaterial({ color: 0x9fd1e0, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.65 })
      );
    }
    return this.cache.get(key) as THREE.MeshStandardMaterial;
  }

  static disposeAll(): void {
    for (const mat of this.cache.values()) mat.dispose();
    this.cache.clear();
  }
}
