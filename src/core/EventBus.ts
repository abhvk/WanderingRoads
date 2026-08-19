/**
 * EventBus
 * ---------
 * Central, strongly-typed publish/subscribe hub. Systems should never reach
 * into each other directly (e.g. UI reading Vehicle internals) — instead they
 * emit/listen on typed events declared in GameEvents.
 *
 * Extension: add new event names + payload shapes to GameEventMap in
 * types/GameTypes.ts. No changes to this file are needed to add new events.
 */

export type EventHandler<T> = (payload: T) => void;

export class EventBus<EventMap extends Record<string, unknown>> {
  private listeners: Map<keyof EventMap, Set<EventHandler<any>>> = new Map();

  on<K extends keyof EventMap>(event: K, handler: EventHandler<EventMap[K]>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(handler);
    return () => this.off(event, handler);
  }

  once<K extends keyof EventMap>(event: K, handler: EventHandler<EventMap[K]>): void {
    const wrapped: EventHandler<EventMap[K]> = (payload) => {
      this.off(event, wrapped);
      handler(payload);
    };
    this.on(event, wrapped);
  }

  off<K extends keyof EventMap>(event: K, handler: EventHandler<EventMap[K]>): void {
    this.listeners.get(event)?.delete(handler);
  }

  emit<K extends keyof EventMap>(event: K, payload: EventMap[K]): void {
    const handlers = this.listeners.get(event);
    if (!handlers) return;
    // Copy to array so a handler unsubscribing mid-emit doesn't break iteration.
    for (const handler of Array.from(handlers)) {
      handler(payload);
    }
  }

  clear(event?: keyof EventMap): void {
    if (event) this.listeners.delete(event);
    else this.listeners.clear();
  }
}
