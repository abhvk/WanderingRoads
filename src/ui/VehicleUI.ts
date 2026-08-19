/**
 * VehicleUI
 * ----------
 * RESERVED EXTENSION POINT — the always-visible speed/fuel readouts already
 * live in HUD.ts (see HUD's speedEl/fuelWrapEl). This file is reserved for
 * a richer in-vehicle panel (gear indicator, damage warning lights, radio
 * station display) once those systems exist, kept separate from HUD so the
 * base HUD doesn't grow unbounded as vehicle features expand.
 */
export interface IVehicleUI {
  show(): void;
  hide(): void;
}
