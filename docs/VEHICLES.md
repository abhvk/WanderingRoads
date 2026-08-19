# Vehicles

## One physics model, four vehicles

`VehiclePhysics` reads a `VehicleDefinition` (mass, wheel positions,
suspension, engine force, traction) and applies the same raycast-wheel
arcade model regardless of vehicle type. `Car`/`Motorcycle`/`Truck` are
thin subclasses of `Vehicle` that exist purely as a place to hang
category-specific gameplay hooks later — they add no physics code.

`Caravan` is the one genuine exception: it adds a spring/damper "virtual
hitch" (`updateHitch`) that pulls its front toward a tow vehicle's rear
hitch point each frame, so it trails through corners instead of behaving
like one rigid body glued to the tow vehicle.

## Adding a new vehicle

Add an entry to `VEHICLE_DEFINITIONS` in `data/VehicleData.ts` matching
`VehicleDefinition` in `vehicles/VehicleDefinition.ts`. Register it via
`vehicleRegistry.register(...)` (or just add it to the seed table — the
default constructor already loads all of `VEHICLE_DEFINITIONS`). No
physics code changes needed unless the vehicle needs genuinely new
behavior (like `Caravan`'s hitch).

## Fuel, damage, upgrades

- `FuelSystem` — consumes fuel proportional to throttle magnitude, emits
  `vehicle:fuelChanged`.
- `VehicleDamage` — health pool reduced by high-speed collision impulses,
  emits `vehicle:damaged`.
- `UpgradeSystem` + `VehicleStats` — installed `UpgradeDefinition`s apply
  multipliers to a vehicle's runtime stats without mutating the shared
  `VehicleDefinition` data object.

None of these are wired to actually multiply into `VehiclePhysics`'s force
calculations yet (`VehicleStats` multipliers exist but aren't read by
`VehiclePhysics.update()`) — that's a small, well-contained follow-up: read
`vehicle.stats.engineForceMultiplier` etc. in `VehiclePhysics.update()`.
