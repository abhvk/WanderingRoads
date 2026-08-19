import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

/**
 * AssetManager
 * -------------
 * Single source of truth for loading + caching GLTF models, textures, and
 * generic JSON data definitions (biomes, vehicles, items...). All loads are
 * cached by URL so repeated requests (e.g. spawning many of the same prop)
 * are free after the first load.
 *
 * Extension: register new loaders (KTX2, audio buffers, etc.) in the
 * constructor and add a matching `loadX()` method.
 */
export type LoadProgressHandler = (loaded: number, total: number, label: string) => void;

export class AssetManager {
  private gltfLoader: GLTFLoader;
  private textureLoader: THREE.TextureLoader;

  private gltfCache = new Map<string, Promise<GLTF>>();
  private textureCache = new Map<string, Promise<THREE.Texture>>();
  private jsonCache = new Map<string, Promise<unknown>>();

  private totalRequested = 0;
  private totalCompleted = 0;
  private onProgress: LoadProgressHandler | null = null;

  constructor() {
    const draco = new DRACOLoader();
    draco.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
    this.gltfLoader = new GLTFLoader();
    this.gltfLoader.setDRACOLoader(draco);
    this.textureLoader = new THREE.TextureLoader();
  }

  setProgressHandler(handler: LoadProgressHandler): void {
    this.onProgress = handler;
  }

  private bump(label: string): void {
    this.totalCompleted++;
    this.onProgress?.(this.totalCompleted, this.totalRequested, label);
  }

  loadGLTF(url: string): Promise<GLTF> {
    if (!this.gltfCache.has(url)) {
      this.totalRequested++;
      const promise = this.gltfLoader.loadAsync(url).then((gltf) => {
        this.bump(url);
        return gltf;
      });
      this.gltfCache.set(url, promise);
    }
    return this.gltfCache.get(url)!;
  }

  loadTexture(url: string): Promise<THREE.Texture> {
    if (!this.textureCache.has(url)) {
      this.totalRequested++;
      const promise = this.textureLoader.loadAsync(url).then((tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        this.bump(url);
        return tex;
      });
      this.textureCache.set(url, promise);
    }
    return this.textureCache.get(url)!;
  }

  async loadJSON<T>(url: string): Promise<T> {
    if (!this.jsonCache.has(url)) {
      this.totalRequested++;
      const promise = fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error(`Failed to load JSON: ${url} (${res.status})`);
          return res.json();
        })
        .then((data) => {
          this.bump(url);
          return data;
        });
      this.jsonCache.set(url, promise);
    }
    return this.jsonCache.get(url)! as Promise<T>;
  }

  /** Deep-clones a cached GLTF scene so multiple instances don't share transforms. */
  async instantiateGLTF(url: string): Promise<THREE.Group> {
    const gltf = await this.loadGLTF(url);
    return gltf.scene.clone(true) as THREE.Group;
  }

  clearCache(): void {
    this.gltfCache.clear();
    this.textureCache.clear();
    this.jsonCache.clear();
    this.totalRequested = 0;
    this.totalCompleted = 0;
  }
}
