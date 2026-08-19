import type { SaveData } from "./SaveData";

/**
 * SaveSerializer
 * ----------------
 * Isolates JSON (de)serialization + version-migration logic from
 * SaveManager's orchestration (which slot to read/write, when to
 * autosave). Add a migration step here whenever SAVE_DATA_VERSION bumps.
 */
export class SaveSerializer {
  serialize(data: SaveData): string {
    return JSON.stringify(data);
  }

  deserialize(raw: string): SaveData | null {
    try {
      const parsed = JSON.parse(raw) as SaveData;
      return this.migrate(parsed);
    } catch {
      return null;
    }
  }

  private migrate(data: SaveData): SaveData {
    // No migrations needed yet (version 1 is current). Future migrations:
    // if (data.version < 2) { data = migrateV1ToV2(data); }
    return data;
  }
}
