/**
 * ServiceContainer
 * -----------------
 * Minimal dependency-injection registry. Systems register themselves under a
 * symbolic key and other systems resolve them by key instead of importing
 * concrete singletons. This keeps modules loosely coupled and swappable
 * (e.g. swap TerrainGenerator implementations without touching consumers).
 */

export class ServiceContainer {
  private services = new Map<string, unknown>();

  register<T>(key: string, instance: T): void {
    if (this.services.has(key)) {
      console.warn(`[ServiceContainer] Overwriting existing service for key "${key}"`);
    }
    this.services.set(key, instance);
  }

  resolve<T>(key: string): T {
    const service = this.services.get(key);
    if (service === undefined) {
      throw new Error(`[ServiceContainer] No service registered for key "${key}"`);
    }
    return service as T;
  }

  tryResolve<T>(key: string): T | undefined {
    return this.services.get(key) as T | undefined;
  }

  has(key: string): boolean {
    return this.services.has(key);
  }

  unregister(key: string): void {
    this.services.delete(key);
  }
}

/** Well-known service keys. Extend this as new global systems are added. */
export const ServiceKeys = {
  EventBus: "EventBus",
  Renderer: "Renderer",
  SceneManager: "SceneManager",
  Camera: "Camera",
  PhysicsWorld: "PhysicsWorld",
  AssetManager: "AssetManager",
  InputManager: "InputManager",
  AudioManager: "AudioManager",
  TimeSystem: "TimeSystem",
  World: "World",
  VehicleRegistry: "VehicleRegistry",
  BiomeManager: "BiomeManager",
  UIManager: "UIManager",
  SaveManager: "SaveManager",
  DebugManager: "DebugManager"
} as const;
