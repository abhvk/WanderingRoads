import { Vehicle } from "@vehicles/Vehicle";

/**
 * Truck
 * ------
 * Thin subclass. Heavier acceleration/mass/fuel tank/braking distance and
 * cargo capacity all come from VehicleDefinition data ("truck_hauler" in
 * data/VehicleData.ts). Cargo capacity will connect to ResourceSystem once
 * that system tracks carried resource weight/volume — see
 * gameplay/ResourceSystem.ts.
 */
export class Truck extends Vehicle {}
