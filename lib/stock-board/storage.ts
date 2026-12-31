export function readJsonStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }

  const saved = window.localStorage.getItem(key);

  if (!saved) {
    return fallback;
  }

  try {
    return JSON.parse(saved) as T;
  } catch {
    return fallback;
  }
}

export function writeJsonStorage<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function removeJsonStorage(key: string) {
  window.localStorage.removeItem(key);
}

export function workspaceStorageKey(key: string, workspaceId: string) {
  return `${key}.${workspaceId}`;
}

export function userStorageKey(key: string, userId: string) {
  return `${key}.${userId}`;
}
