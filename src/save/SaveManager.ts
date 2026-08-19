import { LocalStorageAdapter } from "./LocalStorageAdapter";
import { SaveSerializer } from "./SaveSerializer";
import { SAVE_DATA_VERSION, type SaveData } from "./SaveData";

/**
 * SaveManager
 * ------------
 * Public save/load API. Game.ts calls `save()`/`load()`; this class
 * delegates actual storage to LocalStorageAdapter and (de)serialization to
 * SaveSerializer, so either can be swapped independently (e.g. a cloud-save
 * adapter later, or a binary format for save-file size).
 */
export class SaveManager {
  private adapter = new LocalStorageAdapter();
  private serializer = new SaveSerializer();

  save(slot: string, data: Omit<SaveData, "version" | "savedAtIso">): boolean {
    const full: SaveData = {
      ...data,
      version: SAVE_DATA_VERSION,
      savedAtIso: new Date().toISOString()
    };
    return this.adapter.write(slot, this.serializer.serialize(full));
  }

  load(slot: string): SaveData | null {
    const raw = this.adapter.read(slot);
    if (!raw) return null;
    return this.serializer.deserialize(raw);
  }

  hasSave(slot: string): boolean {
    return this.adapter.read(slot) !== null;
  }

  deleteSave(slot: string): void {
    this.adapter.delete(slot);
  }

  listSaveSlots(): string[] {
    return this.adapter.listSlots();
  }
}
