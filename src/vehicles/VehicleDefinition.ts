/**
 * VehicleDefinition
 * -----------------
 * Data-driven vehicle description. Matches the shape used in data/VehicleData.ts.
 */

export interface WheelDefinition {
  position: { x: number; y: number; z: number };
  radius: number;
  isSteering: boolean;
  isDriven: boolean;
}

export interface VehicleDefinition {
  id: string;
  displayName: string;
  category: "car" | "motorcycle" | "truck" | "caravan" | string;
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
    steerSpeed: number;
  };
  suspension: {
    restLength: number;
    stiffness: number;
    damping: number;
    maxCompression: number;
  };
  traction: {
    tireGrip: number;
    driftGrip: number;
  };
  fuel: {
    capacityLiters: number;
    consumptionPerSecondAtFullThrottle: number;
  };
  health: {
    maxHealth: number;
  };
  boundingBox: {
    width: number;
    height: number;
    length: number;
  };
  upgradeSlots: string[];
  modelUrl: string | null;
}
