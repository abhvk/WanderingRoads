import * as THREE from "three";

/**
 * SceneManager
 * ------------
 * Owns the Three.js scene and named object layers so systems can add
 * content without fighting over the root scene graph.
 */
export class SceneManager {
  readonly scene: THREE.Scene;
  private layers = new Map<string, THREE.Group>();

  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87a0b8);

    // Pre-create common layers
    for (const name of ["terrain", "buildings", "vehicles", "characters", "props", "effects", "debug"]) {
      this.ensureLayer(name);
    }
  }

  ensureLayer(name: string): THREE.Group {
    let group = this.layers.get(name);
    if (!group) {
      group = new THREE.Group();
      group.name = `layer:${name}`;
      this.scene.add(group);
      this.layers.set(name, group);
    }
    return group;
  }

  addTo(layerName: string, object: THREE.Object3D): void {
    this.ensureLayer(layerName).add(object);
  }

  removeFrom(layerName: string, object: THREE.Object3D): void {
    this.layers.get(layerName)?.remove(object);
  }

  getLayer(name: string): THREE.Group | undefined {
    return this.layers.get(name);
  }
}
