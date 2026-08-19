import * as THREE from "three";

/**
 * SceneManager
 * -------------
 * Owns the root THREE.Scene. Provides named "layer" groups (terrain, roads,
 * props, vehicles, characters, effects) so systems add objects to a
 * predictable place instead of scattering directly into `scene`. Makes it
 * trivial to toggle visibility of a whole category for debugging.
 */
export type SceneLayer = "terrain" | "roads" | "buildings" | "vegetation" | "props" | "vehicles" | "characters" | "effects" | "sky";

export class SceneManager {
  readonly scene: THREE.Scene;
  private layers = new Map<SceneLayer, THREE.Group>();

  constructor() {
    this.scene = new THREE.Scene();

    const layerNames: SceneLayer[] = ["sky", "terrain", "roads", "buildings", "vegetation", "props", "vehicles", "characters", "effects"];
    for (const name of layerNames) {
      const group = new THREE.Group();
      group.name = `layer:${name}`;
      this.layers.set(name, group);
      this.scene.add(group);
    }
  }

  getLayer(layer: SceneLayer): THREE.Group {
    return this.layers.get(layer)!;
  }

  addTo(layer: SceneLayer, object: THREE.Object3D): void {
    this.layers.get(layer)!.add(object);
  }

  removeFrom(layer: SceneLayer, object: THREE.Object3D): void {
    this.layers.get(layer)!.remove(object);
  }

  setLayerVisible(layer: SceneLayer, visible: boolean): void {
    this.layers.get(layer)!.visible = visible;
  }
}
