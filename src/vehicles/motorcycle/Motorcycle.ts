import { Vehicle } from "@vehicles/Vehicle";

/**
 * Motorcycle
 * -----------
 * Thin subclass. The two-wheel/leaning feel comes entirely from
 * VehicleDefinition data (fewer wheels, lower mass, tighter steering — see
 * "motorcycle_ranger" in data/VehicleData.ts) rather than a parallel
 * physics implementation.
 *
 * Extension: leaning into corners is a purely visual (non-physical) effect
 * — add it here by rotating `mesh` (not the physics body) around its local
 * Z axis proportional to current lateral acceleration, read from
 * VehiclePhysics each frame in an overridden syncVisuals().
 */
export class Motorcycle extends Vehicle {}
