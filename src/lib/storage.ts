// Browsers can block site data (strict private browsing): reading or writing then throws.

/** localStorage lasts from one visit to the next, sessionStorage until the tab is closed. */
type Area = "localStorage" | "sessionStorage";

export function readStored(key: string, area: Area = "localStorage"): string | null {
  try {
    return window[area].getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: string, area: Area = "localStorage"): void {
  try {
    window[area].setItem(key, value);
  } catch {
    // The choice still applies to this page; it just will not be remembered.
  }
}
