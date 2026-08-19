import * as THREE from "three";
import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";

/**
 * InteractionSystem
 * -------------------
 * Generic "what can the player interact with right now" tracker — separate
 * from TraversalSystem's ladder-specific proximity check (which is
 * movement-mode-changing, not a generic prompt). Vehicles, resource nodes,
 * NPCs, doors, and pickup items all register an InteractableSource here;
 * each frame the nearest one in range is surfaced via
 * "character:interactionAvailable", and pressing interact fires its
 * callback + "character:interactionUsed".
 */
export interface InteractableSource {
  id: string;
  label: string;
  getPosition: () => THREE.Vector3;
  radius: number;
  onInteract: () => void;
}

export class InteractionSystem {
  private sources = new Map<string, InteractableSource>();
  private currentNearest: InteractableSource | null = null;

  constructor(private readonly eventBus: EventBus<GameEventMap>) {}

  register(source: InteractableSource): void {
    this.sources.set(source.id, source);
  }

  unregister(id: string): void {
    this.sources.delete(id);
    if (this.currentNearest?.id === id) this.currentNearest = null;
  }

  update(playerPosition: THREE.Vector3, interactPressed: boolean): void {
    let nearest: InteractableSource | null = null;
    let nearestDist = Infinity;

    for (const source of this.sources.values()) {
      const dist = playerPosition.distanceTo(source.getPosition());
      if (dist <= source.radius && dist < nearestDist) {
        nearest = source;
        nearestDist = dist;
      }
    }

    if (nearest !== this.currentNearest) {
      this.currentNearest = nearest;
      if (nearest) {
        this.eventBus.emit("character:interactionAvailable", { interactionId: nearest.id, label: nearest.label });
      }
    }

    if (interactPressed && this.currentNearest) {
      this.currentNearest.onInteract();
      this.eventBus.emit("character:interactionUsed", { interactionId: this.currentNearest.id });
    }
  }
}
