export type ThemePreference = 'dark' | 'light' | 'system';

export type AppearancePresetId =
  | 'minimal'
  | 'balanced'
  | 'frosted'
  | 'high-contrast'
  | 'custom';

export interface AppearanceSettings {
  preset: AppearancePresetId;
  glassOpacity: number; // 0.02 - 0.24
  glassBlur: number; // 0 - 40 px
  glassSaturation: number; // 100 - 180 %
  borderOpacity: number; // 0.04 - 0.30
  ambientIntensity: number; // 0 - 1
  animationIntensity: number; // 0 | 0.5 | 1
}

export const DEFAULT_APPEARANCE_SETTINGS: AppearanceSettings = {
  preset: 'balanced',
  glassOpacity: 0.06,
  glassBlur: 20,
  glassSaturation: 140,
  borderOpacity: 0.1,
  ambientIntensity: 0.75,
  animationIntensity: 1,
};

export const APPEARANCE_PRESETS: Record<
  Exclude<AppearancePresetId, 'custom'>,
  {
    label: string;
    description: string;
    settings: Omit<AppearanceSettings, 'preset'>;
  }
> = {
  minimal: {
    label: 'Minimal',
    description: 'Ultra-clean, low-opacity surfaces with subtle ambient light.',
    settings: {
      glassOpacity: 0.03,
      glassBlur: 12,
      glassSaturation: 120,
      borderOpacity: 0.07,
      ambientIntensity: 0.45,
      animationIntensity: 1,
    },
  },
  balanced: {
    label: 'Balanced Glass',
    description: 'Default Vault7 depth, crisp borders, and restrained ambient glow.',
    settings: {
      glassOpacity: 0.06,
      glassBlur: 20,
      glassSaturation: 140,
      borderOpacity: 0.1,
      ambientIntensity: 0.75,
      animationIntensity: 1,
    },
  },
  frosted: {
    label: 'Frosted Glass',
    description: 'Higher blur and saturation for pronounced layered depth.',
    settings: {
      glassOpacity: 0.11,
      glassBlur: 32,
      glassSaturation: 165,
      borderOpacity: 0.14,
      ambientIntensity: 0.95,
      animationIntensity: 1,
    },
  },
  'high-contrast': {
    label: 'High Contrast',
    description: 'Near-solid surfaces and stronger borders for maximum legibility.',
    settings: {
      glassOpacity: 0.88,
      glassBlur: 0,
      glassSaturation: 100,
      borderOpacity: 0.24,
      ambientIntensity: 0.2,
      animationIntensity: 0.5,
    },
  },
};

export const APPEARANCE_RANGES = {
  glassOpacity: { min: 0.02, max: 0.24, step: 0.01 },
  glassBlur: { min: 0, max: 40, step: 2 },
  borderOpacity: { min: 0.04, max: 0.3, step: 0.01 },
  ambientIntensity: { min: 0, max: 1, step: 0.05 },
} as const;

/**
 * Apply centralized glassmorphism and ambient lighting CSS variables to :root.
 */
export function applyAppearanceToRoot(
  settings: AppearanceSettings,
  resolvedTheme: 'dark' | 'light',
): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  const isHighContrast = settings.preset === 'high-contrast';
  const effectiveOpacity =
    resolvedTheme === 'light'
      ? isHighContrast
        ? 0.96
        : Math.min(0.85, settings.glassOpacity * 4.5 + 0.42)
      : settings.glassOpacity;

  const effectiveBorderOpacity =
    resolvedTheme === 'light'
      ? Math.min(0.24, settings.borderOpacity + 0.04)
      : settings.borderOpacity;

  root.style.setProperty('--glass-opacity', effectiveOpacity.toFixed(3));
  root.style.setProperty('--glass-blur', `${settings.glassBlur}px`);
  root.style.setProperty('--glass-saturation', `${settings.glassSaturation}%`);
  root.style.setProperty('--glass-border-opacity', effectiveBorderOpacity.toFixed(3));
  root.style.setProperty(
    '--glass-shadow-opacity',
    resolvedTheme === 'dark' ? '0.28' : '0.07',
  );
  root.style.setProperty('--glass-radius', '20px');
  root.style.setProperty(
    '--glass-rgb',
    resolvedTheme === 'dark' ? (isHighContrast ? '17, 24, 39' : '255, 255, 255') : '255, 255, 255',
  );
  root.style.setProperty(
    '--glass-border-rgb',
    resolvedTheme === 'dark' ? '255, 255, 255' : '15, 23, 42',
  );
  root.style.setProperty('--ambient-intensity', settings.ambientIntensity.toFixed(2));
  root.style.setProperty('--motion-scale', settings.animationIntensity.toString());
}
