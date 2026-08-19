/**
 * VehicleStats
 * -------------
 * Runtime-mutable stat multipliers layered on top of a VehicleDefinition's
 * base values. UpgradeSystem writes to this rather than mutating the shared
 * (potentially cached/reused) VehicleDefinition data object directly.
 */
export class VehicleStats {
  engineForceMultiplier = 1;
  suspensionStiffnessMultiplier = 1;
  tireGripMultiplier = 1;
  fuelCapacityMultiplier = 1;
  maxHealthMultiplier = 1;

  reset(): void {
    this.engineForceMultiplier = 1;
    this.suspensionStiffnessMultiplier = 1;
    this.tireGripMultiplier = 1;
    this.fuelCapacityMultiplier = 1;
    this.maxHealthMultiplier = 1;
  }
}
