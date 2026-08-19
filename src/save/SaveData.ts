/**
 * SaveData
 * ---------
 * The full serializable save-game shape. Every system that needs to persist
 * state contributes a slice here. Versioned so SaveManager can migrate old
 * saves forward if the shape changes.
 */
export interface SaveData {
  version: number;
  savedAtIso: string;

  world: {
    seed: number;
  };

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

  time: {
    hourOfDay: number;
  };

  // Future systems append their own slices here:
  // inventory?: InventorySaveSlice;
  // quests?: QuestSaveSlice;
  // discoveries?: string[];
}

export const SAVE_DATA_VERSION = 1;
