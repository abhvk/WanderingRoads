import type { Location } from "./Location";
import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";

/**
 * LocationManager
 * -----------------
 * Minimal working registry + proximity-discovery check. Call update() each
 * frame (or throttled) with the player's world position; emits
 * "discovery:made" the first time the player enters a location's
 * discoveryRadius.
 */
export class LocationManager {
  private locations: Location[] = [];

  constructor(private readonly eventBus: EventBus<GameEventMap>) {}

  register(location: Location): void {
    this.locations.push(location);
  }

  update(playerWorldX: number, playerWorldZ: number): void {
    for (const location of this.locations) {
      if (location.discovered) continue;
      const dx = location.definition.worldX - playerWorldX;
      const dz = location.definition.worldZ - playerWorldZ;
      if (Math.hypot(dx, dz) <= location.definition.discoveryRadius) {
        location.discovered = true;
        this.eventBus.emit("discovery:made", { locationId: location.definition.id, name: location.definition.displayName });
      }
    }
  }

  getAll(): Location[] {
    return this.locations;
  }
}
