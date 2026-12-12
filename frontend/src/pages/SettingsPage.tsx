import { RefreshCw, RotateCcw, Server, Sliders, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { ModeToggle } from '@/components/education/ModeToggle';
import {
  APPEARANCE_PRESETS,
  APPEARANCE_RANGES,
  type AppearancePresetId,
  type ThemePreference,
} from '@/config/themeConfig';
import { useTheme } from '@/hooks/useTheme';
import { useBackendHealth, useBackendInfo } from '@/hooks/useSystemStatus';
import { systemApi } from '@/services/api';

const THEME_OPTIONS: Array<{ id: ThemePreference; label: string }> = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
  { id: 'system', label: 'System' },
];

const ANIMATION_OPTIONS = [
  { value: 0, label: 'Reduced' },
  { value: 0.5, label: 'Subtle' },
  { value: 1, label: 'Standard' },
];

export function SettingsPage() {
  const {
    theme,
    setTheme,
    appearance,
    updateAppearance,
    applyPreset,
    resetAppearance,
  } = useTheme();
  const {
    data: health,
    isLoading: healthLoading,
    isError: healthError,
    refetch: refetchHealth,
  } = useBackendHealth();
  const { data: info, refetch: refetchInfo } = useBackendInfo();

  const handleRefresh = () => {
    void refetchHealth();
    void refetchInfo();
  };

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Settings
        </h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Configure appearance, glassmorphism depth, explanation mode, and inspect live
          backend connectivity.
        </p>
      </div>

      {/* Appearance Section */}
      <GlassSurface variant="clear" className="p-6 sm:p-8 space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-base font-semibold text-foreground">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>Appearance & Glassmorphism</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Changes apply immediately via centralized CSS tokens and are stored locally.
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={resetAppearance}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Default
          </Button>
        </div>

        {/* Theme & Explanation Mode */}
        <div className="grid gap-6 border-b border-border/50 pb-6 md:grid-cols-2">
          <div className="space-y-2">
            <div className="text-sm font-medium text-foreground">Color Theme</div>
            <p className="text-xs text-muted-foreground">
              Choose Dark, Light, or follow your OS preference.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {THEME_OPTIONS.map((opt) => (
                <Button
                  key={opt.id}
                  size="sm"
                  variant={theme === opt.id ? 'default' : 'outline'}
                  onClick={() => setTheme(opt.id)}
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-medium text-foreground">Explanation Mode</div>
            <p className="text-xs text-muted-foreground">
              Switch between plain-language analogies and mathematical notation.
            </p>
            <div className="pt-1">
              <ModeToggle />
            </div>
          </div>
        </div>

        {/* Presets */}
        <div className="space-y-3">
          <div className="text-sm font-medium text-foreground">Surface Presets</div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(
              Object.keys(APPEARANCE_PRESETS) as Array<
                Exclude<AppearancePresetId, 'custom'>
              >
            ).map((presetKey) => {
              const preset = APPEARANCE_PRESETS[presetKey];
              const active = appearance.preset === presetKey;
              return (
                <button
                  key={presetKey}
                  type="button"
                  onClick={() => applyPreset(presetKey)}
                  aria-pressed={active}
                  className={`rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-primary bg-primary/12 text-foreground'
                      : 'border-border/60 bg-background/30 text-muted-foreground hover:bg-muted/40 hover:text-foreground'
                  }`}
                >
                  <div className="text-sm font-medium text-foreground">
                    {preset.label}
                  </div>
                  <div className="mt-1 text-xs leading-relaxed">
                    {preset.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Fine-Grained Sliders */}
        <div className="grid gap-6 border-t border-border/50 pt-6 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="glass-opacity-slider" className="font-medium text-foreground">
                Glass Transparency
              </label>
              <span className="font-mono text-muted-foreground">
                {Math.round(appearance.glassOpacity * 100)}%
              </span>
            </div>
            <input
              id="glass-opacity-slider"
              type="range"
              min={APPEARANCE_RANGES.glassOpacity.min}
              max={APPEARANCE_RANGES.glassOpacity.max}
              step={APPEARANCE_RANGES.glassOpacity.step}
              value={Math.min(
                APPEARANCE_RANGES.glassOpacity.max,
                appearance.glassOpacity,
              )}
              onChange={(e) =>
                updateAppearance({ glassOpacity: Number.parseFloat(e.target.value) })
              }
              className="w-full accent-primary"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="glass-blur-slider" className="font-medium text-foreground">
                Background Blur
              </label>
              <span className="font-mono text-muted-foreground">
                {appearance.glassBlur}px
              </span>
            </div>
            <input
              id="glass-blur-slider"
              type="range"
              min={APPEARANCE_RANGES.glassBlur.min}
              max={APPEARANCE_RANGES.glassBlur.max}
              step={APPEARANCE_RANGES.glassBlur.step}
              value={appearance.glassBlur}
              onChange={(e) =>
                updateAppearance({ glassBlur: Number.parseInt(e.target.value, 10) })
              }
              className="w-full accent-primary"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="ambient-intensity-slider"
                className="font-medium text-foreground"
              >
                Ambient Lighting Intensity
              </label>
              <span className="font-mono text-muted-foreground">
                {Math.round(appearance.ambientIntensity * 100)}%
              </span>
            </div>
            <input
              id="ambient-intensity-slider"
              type="range"
              min={APPEARANCE_RANGES.ambientIntensity.min}
              max={APPEARANCE_RANGES.ambientIntensity.max}
              step={APPEARANCE_RANGES.ambientIntensity.step}
              value={appearance.ambientIntensity}
              onChange={(e) =>
                updateAppearance({ ambientIntensity: Number.parseFloat(e.target.value) })
              }
              className="w-full accent-primary"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="border-opacity-slider"
                className="font-medium text-foreground"
              >
                Border Visibility
              </label>
              <span className="font-mono text-muted-foreground">
                {Math.round(appearance.borderOpacity * 100)}%
              </span>
            </div>
            <input
              id="border-opacity-slider"
              type="range"
              min={APPEARANCE_RANGES.borderOpacity.min}
              max={APPEARANCE_RANGES.borderOpacity.max}
              step={APPEARANCE_RANGES.borderOpacity.step}
              value={appearance.borderOpacity}
              onChange={(e) =>
                updateAppearance({ borderOpacity: Number.parseFloat(e.target.value) })
              }
              className="w-full accent-primary"
            />
          </div>
        </div>

        {/* Animation Intensity */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/50 pt-6">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-primary" />
            <div>
              <div className="text-sm font-medium text-foreground">
                Animation Intensity
              </div>
              <div className="text-xs text-muted-foreground">
                Respects OS reduced-motion preference automatically.
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {ANIMATION_OPTIONS.map((opt) => (
              <Button
                key={opt.label}
                size="sm"
                variant={appearance.animationIntensity === opt.value ? 'default' : 'outline'}
                onClick={() => updateAppearance({ animationIntensity: opt.value })}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </div>
      </GlassSurface>

      {/* Backend API Connectivity */}
      <GlassSurface variant="clear" className="p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Server className="h-4 w-4 text-primary" />
            <h3 className="text-base font-semibold text-foreground">
              Backend API Connectivity
            </h3>
          </div>
          <Button size="sm" variant="outline" onClick={handleRefresh}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>

        <div className="grid gap-3 text-xs sm:grid-cols-3">
          <div className="rounded-xl border border-border/50 bg-background/40 px-4 py-3">
            <div className="text-muted-foreground">Endpoint Base</div>
            <div className="mt-1 font-mono font-medium text-foreground">
              {systemApi.baseUrl}
            </div>
          </div>

          <div className="rounded-xl border border-border/50 bg-background/40 px-4 py-3">
            <div className="text-muted-foreground">API Status</div>
            <div className="mt-1">
              {healthLoading ? (
                <Badge variant="outline">Checking...</Badge>
              ) : health?.status === 'ok' ? (
                <Badge variant="success">Online (v{health.version})</Badge>
              ) : healthError ? (
                <Badge variant="destructive">Offline</Badge>
              ) : (
                <Badge variant="warning">Unknown</Badge>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-border/50 bg-background/40 px-4 py-3">
            <div className="text-muted-foreground">PostgreSQL / Default (k, n)</div>
            <div className="mt-1 font-mono font-medium text-foreground">
              {health?.database ?? 'unavailable'}
              {info
                ? ` · (${info.default_threshold.k}, ${info.default_threshold.n})`
                : ''}
            </div>
          </div>
        </div>

        {healthError && (
          <p className="text-xs text-muted-foreground">
            To bring the backend online, run{' '}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
              uvicorn app.main:app --reload --port 8000
            </code>{' '}
            inside <code className="font-mono">backend/</code>.
          </p>
        )}
      </GlassSurface>
    </div>
  );
}
