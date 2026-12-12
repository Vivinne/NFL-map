/** S3 storage: remembers small preferences; silently does nothing when storage is blocked. */

const NAMESPACE = "nfl-stadium-map:";

export function readPref(key: string): string | null {
  try {
    return globalThis.localStorage?.getItem(NAMESPACE + key) ?? null;
  } catch {
    return null;
  }
}

export function writePref(key: string, value: string): void {
  try {
    globalThis.localStorage?.setItem(NAMESPACE + key, value);
  } catch {
    // Private mode or blocked storage: preference is simply not remembered.
  }
}
