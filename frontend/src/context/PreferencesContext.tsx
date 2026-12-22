import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

export type Theme = 'dark' | 'light';

interface Preferences {
  theme: Theme;
  /** True when the fluid background animation is stopped. */
  wavesPaused: boolean;
  toggleTheme: () => void;
  toggleWaves: () => void;
}

const THEME_KEY = 'theme';
const WAVES_KEY = 'waves-paused';

const PreferencesContext = createContext<Preferences | null>(null);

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

export const PreferencesProvider = ({ children }: { children: ReactNode }) => {
  // Server and first client render use the defaults, then the effect below syncs the stored choice.
  const [theme, setTheme] = useState<Theme>('dark');
  const [wavesPaused, setWavesPaused] = useState(false);
  const transitionTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const stored = readStorage(THEME_KEY);
    setTheme(stored === 'light' || stored === 'dark' ? stored : 'dark');

    const storedWaves = readStorage(WAVES_KEY);
    // Without a saved choice, people who ask their OS for reduced motion start with the waves stopped.
    setWavesPaused(
      storedWaves === null ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : storedWaves === '1',
    );
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute('content', theme === 'light' ? '#f5f8fc' : '#0d0d0d');
  }, [theme]);

  useEffect(() => () => window.clearTimeout(transitionTimer.current), []);

  const toggleTheme = useCallback(() => {
    const root = document.documentElement;
    root.classList.add('theme-transition');
    window.clearTimeout(transitionTimer.current);
    transitionTimer.current = window.setTimeout(() => root.classList.remove('theme-transition'), 400);

    setTheme((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark';
      writeStorage(THEME_KEY, next);
      return next;
    });
  }, []);

  const toggleWaves = useCallback(() => {
    setWavesPaused((current) => {
      writeStorage(WAVES_KEY, current ? '0' : '1');
      return !current;
    });
  }, []);

  const value = useMemo(
    () => ({ theme, wavesPaused, toggleTheme, toggleWaves }),
    [theme, wavesPaused, toggleTheme, toggleWaves],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
};

export const usePreferences = (): Preferences => {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences must be used inside PreferencesProvider');
  return context;
};
