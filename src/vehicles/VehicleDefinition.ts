/**
 * VehicleDefinition
 * -------------------
 * Pure data describing a vehicle's physical characteristics. VehiclePhysics
 * reads these values rather than having per-vehicle-type physics code —
 * Car/Caravan/Motorcycle/Truck differ by DATA (mass, wheel count/position,
 * suspension stiffness...), not by separate physics implementations, per
 * the master spec requirement to share one vehicle architecture.
 */
export type VehicleCategory = "car" | "caravan" | "motorcycle" | "truck";

export interface WheelDefinition {
  /** local-space offset from vehicle center */
  position: { x: number; y: number; z: number };
  radius: number;
  isSteering: boolean;
  isDriven: boolean;
}

export interface VehicleDefinition {
  id: string;
  displayName: string;
  category: VehicleCategory;

  mass: number;
  centerOfMassOffset: { x: number; y: number; z: number };

  wheels: WheelDefinition[];

  engine: {
    maxForwardForce: number;
    maxReverseForce: number;
    brakeForce: number;
  };

  steering: {
    maxSteerAngleRadians: number;
    steerSpeed: number; // how fast steering angle interpolates toward target
  };

  suspension: {
    restLength: number;
    stiffness: number;
    damping: number;
    maxCompression: number;
  };

  traction: {
    tireGrip: number; // 0..1, higher = less sliding
    driftGrip: number; // grip while handbrake engaged
  };

  fuel: {
    capacityLiters: number;
    consumptionPerSecondAtFullThrottle: number;
  };

  health: {
    maxHealth: number;
  };

  boundingBox: { width: number; height: number; length: number };

  upgradeSlots: string[]; // e.g. ["engine", "suspension", "tires", "fuelTank"]

  modelUrl: string | null; // null => use placeholder box geometry
}
