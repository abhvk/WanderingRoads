import { Vehicle } from "@vehicles/Vehicle";

/**
 * Car
 * ----
 * Thin marker subclass — Car has no physics/behavior differences from the
 * base Vehicle beyond its VehicleDefinition data (see data/VehicleData.ts:
 * "car_wanderer"). Exists so vehicle-category-specific gameplay hooks
 * (e.g. a future "sedan handling" tweak) have a natural place to live
 * without touching shared Vehicle logic.
 */
export class Car extends Vehicle {}
