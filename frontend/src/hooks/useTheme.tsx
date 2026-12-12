import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  APPEARANCE_PRESETS,
  DEFAULT_APPEARANCE_SETTINGS,
  applyAppearanceToRoot,
  type AppearancePresetId,
  type AppearanceSettings,
  type ThemePreference,
} from '@/config/themeConfig';

interface ThemeContextValue {
  theme: ThemePreference;
  resolvedTheme: 'dark' | 'light';
  setTheme: (theme: ThemePreference) => void;
  toggleTheme: () => void;
  appearance: AppearanceSettings;
  updateAppearance: (patch: Partial<AppearanceSettings>) => void;
  applyPreset: (preset: Exclude<AppearancePresetId, 'custom'>) => void;
  resetAppearance: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const THEME_STORAGE_KEY = 'vault7-ui-theme';
const APPEARANCE_STORAGE_KEY = 'vault7-ui-appearance';

function getSystemTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>(() => {
    if (typeof window === 'undefined') return 'dark';
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
    return 'dark';
  });

  const [systemTheme, setSystemTheme] = useState<'dark' | 'light'>(getSystemTheme);

  const [appearance, setAppearance] = useState<AppearanceSettings>(() => {
    if (typeof window === 'undefined') return DEFAULT_APPEARANCE_SETTINGS;
    try {
      const raw = window.localStorage.getItem(APPEARANCE_STORAGE_KEY);
      if (!raw) return DEFAULT_APPEARANCE_SETTINGS;
      const parsed = JSON.parse(raw) as Partial<AppearanceSettings>;
      return { ...DEFAULT_APPEARANCE_SETTINGS, ...parsed };
    } catch {
      return DEFAULT_APPEARANCE_SETTINGS;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const handler = () => setSystemTheme(mq.matches ? 'light' : 'dark');
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  const resolvedTheme: 'dark' | 'light' = theme === 'system' ? systemTheme : theme;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(resolvedTheme);
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    applyAppearanceToRoot(appearance, resolvedTheme);
  }, [theme, resolvedTheme, appearance]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(appearance));
    }
  }, [appearance]);

  const setTheme = (next: ThemePreference) => setThemeState(next);
  const toggleTheme = () =>
    setThemeState((prev) => {
      const active = prev === 'system' ? systemTheme : prev;
      return active === 'dark' ? 'light' : 'dark';
    });

  const updateAppearance = (patch: Partial<AppearanceSettings>) => {
    setAppearance((prev) => ({
      ...prev,
      ...patch,
      preset: patch.preset ?? 'custom',
    }));
  };

  const applyPreset = (preset: Exclude<AppearancePresetId, 'custom'>) => {
    setAppearance({
      preset,
      ...APPEARANCE_PRESETS[preset].settings,
    });
  };

  const resetAppearance = () => {
    setAppearance(DEFAULT_APPEARANCE_SETTINGS);
    setThemeState('dark');
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        resolvedTheme,
        setTheme,
        toggleTheme,
        appearance,
        updateAppearance,
        applyPreset,
        resetAppearance,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
