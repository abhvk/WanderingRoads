/**
 * DataLoader
 * -----------
 * RESERVED EXTENSION POINT (partially applicable already).
 *
 * BiomeData.ts and VehicleData.ts currently ship as typed TS modules for
 * compile-time safety during early development. Once content volume grows
 * enough that non-programmers need to tune data files directly, migrate
 * those tables to public/data/{biomes,vehicles}/*.json and load them
 * through this class (which just wraps AssetManager.loadJSON with
 * per-category typed helpers), registering results into
 * VehicleRegistry/BiomeManager the same way the static imports do today.
 */
import type { AssetManager } from "@core/AssetManager";

export class DataLoader {
  constructor(private readonly assetManager: AssetManager) {}

  async loadVehicleDefinitions(): Promise<Record<string, unknown>> {
    return this.assetManager.loadJSON("/data/vehicles/index.json");
  }

  async loadBiomeDefinitions(): Promise<Record<string, unknown>> {
    return this.assetManager.loadJSON("/data/biomes/index.json");
  }
}
