"use client";

/**
 * Cache memori ringan untuk data halaman dashboard (scoped mengikut userId).
 * Membolehkan pertukaran halaman berlaku serta-merta (0ms) sambil menyegar semula di latar belakang.
 */
let activeUserId: string | null = null;
const store = new Map<string, any>();

export function setCacheScope(userId: string | null) {
  if (activeUserId !== userId) {
    store.clear();
    activeUserId = userId;
  }
}

export function getCached<T>(key: string): T | undefined {
  return store.get(key) as T | undefined;
}

export function setCached<T>(key: string, value: T): T {
  store.set(key, value);
  return value;
}

export function invalidateCache(prefix?: string) {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of Array.from(store.keys())) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
}
