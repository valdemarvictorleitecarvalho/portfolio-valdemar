/** Reads a saved preference. Private windows can block storage, and a preference is never worth a crash. */
export function readPreference(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Whether this already happened since the visitor opened the site, and remembers that now it did. */
export function firstInVisit(key: string): boolean {
  try {
    const first = sessionStorage.getItem(key) === null;
    sessionStorage.setItem(key, 'yes');
    return first;
  } catch {
    return true;
  }
}

/** Forgets a preference, so the site goes back to following the browser. */
export function forgetPreference(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Nothing could have been saved.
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
