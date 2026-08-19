/**
 * LocalStorageAdapter
 * ----------------------
 * Thin wrapper around window.localStorage so SaveManager doesn't call the
 * browser API directly — swappable for IndexedDB or a remote save backend
 * later without touching SaveManager's public API.
 */
export class LocalStorageAdapter {
  constructor(private readonly namespace = "wandering-roads") {}

  private key(slot: string): string {
    return `${this.namespace}:${slot}`;
  }

  read(slot: string): string | null {
    try {
      return window.localStorage.getItem(this.key(slot));
    } catch {
      return null; // localStorage unavailable (private browsing, quota, etc.)
    }
  }

  write(slot: string, data: string): boolean {
    try {
      window.localStorage.setItem(this.key(slot), data);
      return true;
    } catch {
      return false;
    }
  }

  delete(slot: string): void {
    try {
      window.localStorage.removeItem(this.key(slot));
    } catch {
      /* ignore */
    }
  }

  listSlots(): string[] {
    const slots: string[] = [];
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key?.startsWith(`${this.namespace}:`)) {
          slots.push(key.slice(this.namespace.length + 1));
        }
      }
    } catch {
      /* ignore */
    }
    return slots;
  }
}
