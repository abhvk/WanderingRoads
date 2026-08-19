/**
 * ObjectPool
 * -----------
 * Generic reusable-object pool to avoid GC churn for frequently
 * created/destroyed objects (e.g. particle instances, temporary raycast
 * result objects). Not yet consumed anywhere in the current codebase — a
 * genuine reserved utility for when profiling shows allocation pressure
 * (e.g. once environment/Rain.ts or a large NPC population needs it).
 */
export class ObjectPool<T> {
  private available: T[] = [];

  constructor(private readonly factory: () => T, private readonly reset: (item: T) => void, initialSize = 0) {
    for (let i = 0; i < initialSize; i++) this.available.push(factory());
  }

  acquire(): T {
    return this.available.pop() ?? this.factory();
  }

  release(item: T): void {
    this.reset(item);
    this.available.push(item);
  }

  get pooledCount(): number {
    return this.available.length;
  }
}
