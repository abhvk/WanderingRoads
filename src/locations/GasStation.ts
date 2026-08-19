/**
 * GasStation
 * -----------
 * RESERVED EXTENSION POINT. Intended to register an InteractionSystem
 * source (character/InteractionSystem.ts) at its pump position that calls
 * `activeVehicle.fuel.refuel(amount)` on interact — the FuelSystem API
 * already supports this; this file just needs the world placement +
 * interaction wiring once BuildingGenerator can place gas_station type
 * buildings.
 */
export {};
