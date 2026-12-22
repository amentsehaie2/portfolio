import { useEffect, useMemo, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';

export type Theme = 'dark' | 'light';

interface Snapshot {
  theme: Theme;
  /** True when the fluid background animation is stopped. */
  wavesPaused: boolean;
}

interface Preferences extends Snapshot {
  toggleTheme: () => void;
  toggleWaves: () => void;
}

const THEME_KEY = 'theme';
const WAVES_KEY = 'waves-paused';

const SERVER_SNAPSHOT: Snapshot = { theme: 'dark', wavesPaused: false };

const readStorage = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeStorage = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked (private mode); the preference then lasts for this visit only.
  }
};

const readSnapshot = (): Snapshot => {
  const theme = readStorage(THEME_KEY) === 'light' ? 'light' : 'dark';
  const storedWaves = readStorage(WAVES_KEY);
  return {
    theme,
    // Without a saved choice, people who ask their OS for reduced motion start with the waves stopped.
    wavesPaused:
      storedWaves === null ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : storedWaves === '1',
  };
};

// The preferences live in a tiny external store read through useSyncExternalStore. During hydration React uses
// the server snapshot (defaults) so the markup matches the prerendered HTML, then switches to the saved
// values, however late a Suspense boundary happens to hydrate.
let current: Snapshot | null = null;
const listeners = new Set<() => void>();

const getSnapshot = (): Snapshot => (current ??= readSnapshot());
const getServerSnapshot = (): Snapshot => SERVER_SNAPSHOT;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const update = (next: Snapshot) => {
  current = next;
  listeners.forEach((listener) => listener());
};

let transitionTimer: number | undefined;

const toggleTheme = () => {
  const snapshot = getSnapshot();
  const theme: Theme = snapshot.theme === 'dark' ? 'light' : 'dark';
  const root = document.documentElement;

  // Brief colour fade while the theme switches (see index.css).
  root.classList.add('theme-transition');
  window.clearTimeout(transitionTimer);
  transitionTimer = window.setTimeout(() => root.classList.remove('theme-transition'), 400);

  root.dataset.theme = theme;
  writeStorage(THEME_KEY, theme);
  update({ ...snapshot, theme });
};

const toggleWaves = () => {
  const snapshot = getSnapshot();
  const wavesPaused = !snapshot.wavesPaused;
  writeStorage(WAVES_KEY, wavesPaused ? '1' : '0');
  update({ ...snapshot, wavesPaused });
};

// Every consumer subscribes to the store itself (instead of reading a context value from a parent). A Suspense
// boundary can hydrate after the saved preferences were applied; reading the store inside each component means
// its hydration render still starts from the server snapshot and matches the prerendered HTML.
export const usePreferences = (): Preferences => {
  const { theme, wavesPaused } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => ({ theme, wavesPaused, toggleTheme, toggleWaves }), [theme, wavesPaused]);
};

export const PreferencesProvider = ({ children }: { children: ReactNode }) => {
  const { theme } = usePreferences();

  useEffect(() => {
    // index.html already applied the saved theme before first paint; keep the address-bar colour in step with it.
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f5f8fc' : '#0d0d0d');
  }, [theme]);

  return <>{children}</>;
};
