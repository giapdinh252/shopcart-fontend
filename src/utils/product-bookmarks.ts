const KEY = "shopcart:bookmarks";
const EMPTY = "[]";
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

export function readBookmarks(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

/** Stable snapshot for useSyncExternalStore. */
export function bookmarkSnapshot(): string {
  if (typeof window === "undefined") return EMPTY;
  try {
    return window.localStorage.getItem(KEY) ?? EMPTY;
  } catch {
    return EMPTY;
  }
}

export function subscribeBookmarks(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) callback();
  };
  listeners.add(callback);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

/** Returns the new saved state. Storage failures keep the in-memory answer. */
export function toggleBookmark(productId: string): boolean {
  if (typeof window === "undefined") return false;
  const current = readBookmarks();
  const next = current.includes(productId)
    ? current.filter((id) => id !== productId)
    : [...current, productId];
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode/quota: the toggle still works for this render.
  }
  notify();
  return next.includes(productId);
}
