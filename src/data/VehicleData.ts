import type { VehicleDefinition } from "@vehicles/VehicleDefinition";

/**
 * VEHICLE_DEFINITIONS
 * ---------------------
 * Initial data-driven vehicle table (mirrors BiomeData.ts's approach).
 * Long-term, move to public/data/vehicles/*.json via DataLoader.
 */
export const VEHICLE_DEFINITIONS: Record<string, VehicleDefinition> = {
  car_wanderer: {
    id: "car_wanderer",
    displayName: "Wanderer Sedan",
    category: "car",
    mass: 1100,
    centerOfMassOffset: { x: 0, y: -0.4, z: 0 },
    wheels: [
      { position: { x: -0.8, y: -0.35, z: 1.3 }, radius: 0.35, isSteering: true, isDriven: false },
      { position: { x: 0.8, y: -0.35, z: 1.3 }, radius: 0.35, isSteering: true, isDriven: false },
      { position: { x: -0.8, y: -0.35, z: -1.3 }, radius: 0.35, isSteering: false, isDriven: true },
      { position: { x: 0.8, y: -0.35, z: -1.3 }, radius: 0.35, isSteering: false, isDriven: true }
    ],
    engine: { maxForwardForce: 9000, maxReverseForce: 4000, brakeForce: 12000 },
    steering: { maxSteerAngleRadians: 0.55, steerSpeed: 4 },
    suspension: { restLength: 0.5, stiffness: 28000, damping: 2600, maxCompression: 0.35 },
    traction: { tireGrip: 0.92, driftGrip: 0.35 },
    fuel: { capacityLiters: 50, consumptionPerSecondAtFullThrottle: 0.35 },
    health: { maxHealth: 100 },
    boundingBox: { width: 1.8, height: 1.3, length: 4.2 },
    upgradeSlots: ["engine", "suspension", "tires", "fuelTank"],
    modelUrl: null
  },

  motorcycle_ranger: {
    id: "motorcycle_ranger",
    displayName: "Ranger Motorcycle",
    category: "motorcycle",
    mass: 220,
    centerOfMassOffset: { x: 0, y: -0.3, z: 0 },
    wheels: [
      { position: { x: 0, y: -0.35, z: 1.1 }, radius: 0.33, isSteering: true, isDriven: false },
      { position: { x: 0, y: -0.35, z: -1.1 }, radius: 0.33, isSteering: false, isDriven: true }
    ],
    engine: { maxForwardForce: 4200, maxReverseForce: 1500, brakeForce: 5000 },
    steering: { maxSteerAngleRadians: 0.5, steerSpeed: 5 },
    suspension: { restLength: 0.4, stiffness: 18000, damping: 1800, maxCompression: 0.3 },
    traction: { tireGrip: 0.85, driftGrip: 0.25 },
    fuel: { capacityLiters: 18, consumptionPerSecondAtFullThrottle: 0.18 },
    health: { maxHealth: 60 },
    boundingBox: { width: 0.7, height: 1.2, length: 2.1 },
    upgradeSlots: ["engine", "tires"],
    modelUrl: null
  },

  truck_hauler: {
    id: "truck_hauler",
    displayName: "Hauler Truck",
    category: "truck",
    mass: 2600,
    centerOfMassOffset: { x: 0, y: -0.5, z: -0.3 },
    wheels: [
      { position: { x: -1.1, y: -0.5, z: 1.8 }, radius: 0.5, isSteering: true, isDriven: false },
      { position: { x: 1.1, y: -0.5, z: 1.8 }, radius: 0.5, isSteering: true, isDriven: false },
      { position: { x: -1.1, y: -0.5, z: -1.8 }, radius: 0.5, isSteering: false, isDriven: true },
      { position: { x: 1.1, y: -0.5, z: -1.8 }, radius: 0.5, isSteering: false, isDriven: true }
    ],
    engine: { maxForwardForce: 16000, maxReverseForce: 6000, brakeForce: 20000 },
    steering: { maxSteerAngleRadians: 0.45, steerSpeed: 3 },
    suspension: { restLength: 0.65, stiffness: 42000, damping: 3800, maxCompression: 0.45 },
    traction: { tireGrip: 0.88, driftGrip: 0.3 },
    fuel: { capacityLiters: 120, consumptionPerSecondAtFullThrottle: 0.6 },
    health: { maxHealth: 180 },
    boundingBox: { width: 2.3, height: 2.1, length: 5.8 },
    upgradeSlots: ["engine", "suspension", "tires", "fuelTank", "cargo"],
    modelUrl: null
  },

  caravan_trailer: {
    id: "caravan_trailer",
    displayName: "Caravan Trailer",
    category: "caravan",
    mass: 800,
    centerOfMassOffset: { x: 0, y: -0.3, z: 0 },
    wheels: [
      { position: { x: -0.9, y: -0.4, z: -1.5 }, radius: 0.35, isSteering: false, isDriven: false },
      { position: { x: 0.9, y: -0.4, z: -1.5 }, radius: 0.35, isSteering: false, isDriven: false }
    ],
    engine: { maxForwardForce: 0, maxReverseForce: 0, brakeForce: 3000 },
    steering: { maxSteerAngleRadians: 0, steerSpeed: 0 },
    suspension: { restLength: 0.45, stiffness: 16000, damping: 1600, maxCompression: 0.3 },
    traction: { tireGrip: 0.8, driftGrip: 0.4 },
    fuel: { capacityLiters: 0, consumptionPerSecondAtFullThrottle: 0 },
    health: { maxHealth: 80 },
    boundingBox: { width: 2.0, height: 2.4, length: 4.5 },
    upgradeSlots: ["storage", "solarPanels"],
    modelUrl: null
  }
};
