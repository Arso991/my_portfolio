type Listener = () => void;

let dark = false;
const listeners = new Set<Listener>();

/** jsdom has no matchMedia: this one only knows the colour scheme of the device. */
export function setSystemDark(value: boolean) {
  dark = value;
  window.matchMedia = ((query: string) => ({
    get matches() {
      return query.includes("prefers-color-scheme: dark") && dark;
    },
    media: query,
    addEventListener: (_: string, listener: Listener) => listeners.add(listener),
    removeEventListener: (_: string, listener: Listener) => listeners.delete(listener),
  })) as unknown as typeof window.matchMedia;
  listeners.forEach((listener) => listener());
}
