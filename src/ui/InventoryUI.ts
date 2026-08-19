/**
 * InventoryUI
 * ------------
 * RESERVED EXTENSION POINT. Depends on gameplay/InventorySystem existing
 * with real item stacks (see InventorySystem.ts's reserved interface).
 * Intended to render as a grid overlay toggled via ui:openScreen("inventory"),
 * listening for an "inventory:changed" event this system would add to
 * GameEventMap once InventorySystem is implemented.
 */
export {};
