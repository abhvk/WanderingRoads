import type { LocationDefinition } from "./LocationDefinition";

/**
 * Location
 * ---------
 * Minimal runtime instance wrapping a LocationDefinition with discovered
 * state. Full behavior (spawning the actual buildings/props for the
 * location) depends on BuildingGenerator/SettlementGenerator — see their
 * reserved-extension files in world/.
 */
export class Location {
  discovered = false;

  constructor(readonly definition: LocationDefinition) {}
}
