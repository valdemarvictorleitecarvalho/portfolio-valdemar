/** Reads a saved preference. Private windows can block storage, and a preference is never worth a crash. */
export function readPreference(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Saves a preference when the browser allows it. */
export function savePreference(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The choice still applies to this visit.
  }
}
