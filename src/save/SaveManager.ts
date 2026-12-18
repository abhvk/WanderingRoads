/**
 * SaveManager
 * -----------
 * Minimal localStorage-backed save/load. Expand with versioning + migration later.
 */

export interface SavePayload {
  world: { seed: number };
  player: {
    positionX: number;
    positionY: number;
    positionZ: number;
    activeVehicleId: string | null;
  };
  vehicles: {
    instanceId: string;
    definitionId: string;
    positionX: number;
    positionY: number;
    positionZ: number;
    fuelCurrent: number;
    healthCurrent: number;
  }[];
  time: { hourOfDay: number };
}

export class SaveManager {
  private readonly prefix = "owe_save_";

  save(slot: string, data: SavePayload): void {
    try {
      localStorage.setItem(this.prefix + slot, JSON.stringify(data));
    } catch (e) {
      console.warn("[SaveManager] Failed to save:", e);
    }
  }

  load(slot: string): SavePayload | null {
    try {
      const raw = localStorage.getItem(this.prefix + slot);
      if (!raw) return null;
      return JSON.parse(raw) as SavePayload;
    } catch {
      return null;
    }
  }

  delete(slot: string): void {
    localStorage.removeItem(this.prefix + slot);
  }
}
