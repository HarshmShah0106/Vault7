import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Tooltip } from '@/components/ui/Tooltip';
import { ExpandableTechnical } from '@/components/education/ExpandableTechnical';
import { FormulaContainer } from '@/components/education/FormulaContainer';
import { useExplanationMode } from '@/hooks/useExplanationMode';
import type { ThresholdConfig, ThresholdPresetId } from '@/types/threshold';
import {
  MAX_HOLDERS_N,
  MIN_THRESHOLD_K,
  THRESHOLD_PRESETS,
  calculateThresholdMetrics,
  detectPreset,
  validateThresholdConfig,
} from '@/utils/combinations';

interface ThresholdConfigurationPanelProps {
  config: ThresholdConfig;
  onChange: (next: ThresholdConfig) => void;
}

export function ThresholdConfigurationPanel({
  config,
  onChange,
}: ThresholdConfigurationPanelProps) {
  const { mode } = useExplanationMode();
  const validation = validateThresholdConfig(config.vaultName, config.k, config.n);
  const safeN = Math.min(
    MAX_HOLDERS_N,
    Math.max(MIN_THRESHOLD_K, config.n || MIN_THRESHOLD_K),
  );
  const safeK = Math.min(
    safeN,
    Math.max(MIN_THRESHOLD_K, config.k || MIN_THRESHOLD_K),
  );
  const metrics = calculateThresholdMetrics(safeK, safeN);

  const handlePresetSelect = (presetId: ThresholdPresetId) => {
    if (presetId === 'custom') {
      onChange({ ...config, preset: 'custom' });
      return;
    }
    const found = THRESHOLD_PRESETS.find((p) => p.id === presetId);
    if (found) {
      onChange({
        ...config,
        k: found.k,
        n: found.n,
        preset: found.id,
      });
    }
  };

  const handleNChange = (rawValue: string) => {
    const parsed = Number.parseInt(rawValue, 10);
    const nextN = Number.isNaN(parsed) ? 0 : parsed;
    onChange({
      ...config,
      n: nextN,
      preset: detectPreset(config.k, nextN),
    });
  };

  const handleKChange = (rawValue: string) => {
    const parsed = Number.parseInt(rawValue, 10);
    const nextK = Number.isNaN(parsed) ? 0 : parsed;
    onChange({
      ...config,
      k: nextK,
      preset: detectPreset(nextK, config.n),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-foreground">
            Dynamic (k, n) Parameters
          </h3>
          <p className="text-xs text-muted-foreground">
            {mode === 'beginner'
              ? 'Educational simulation only — does not create a real encrypted vault.'
              : 'Bounded demonstration parameters: 2 <= k <= n <= 100.'}
          </p>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          deg(f) &le; {metrics.polynomialMaxDegree}
        </span>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-2">
        {THRESHOLD_PRESETS.map((preset) => (
          <Button
            key={preset.id}
            type="button"
            size="sm"
            variant={config.preset === preset.id ? 'default' : 'outline'}
            onClick={() => handlePresetSelect(preset.id)}
          >
            {preset.label}
          </Button>
        ))}
        <Button
          type="button"
          size="sm"
          variant={config.preset === 'custom' ? 'default' : 'outline'}
          onClick={() => handlePresetSelect('custom')}
        >
          Custom
        </Button>
      </div>

      {/* Vault Name */}
      <div className="space-y-1.5">
        <label
          htmlFor="demo-vault-name"
          className="text-xs font-medium text-foreground"
        >
          Demonstration Vault Name
        </label>
        <Input
          id="demo-vault-name"
          value={config.vaultName}
          onChange={(e) => onChange({ ...config, vaultName: e.target.value })}
          placeholder="e.g., Vault7 Genesis Demo"
          aria-invalid={Boolean(validation.errors.vaultName)}
        />
        {validation.errors.vaultName && (
          <p className="flex items-center gap-1.5 text-xs text-destructive">
            <AlertCircle className="h-3.5 w-3.5" />
            {validation.errors.vaultName}
          </p>
        )}
      </div>

      {/* n and k sliders */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="threshold-n-input"
              className="flex items-center gap-1.5 text-xs font-medium text-foreground"
            >
              Total Key Holders (n)
              <Tooltip content="Total number of authorized participants who each receive one unique share." />
            </label>
            <span className="font-mono text-xs text-muted-foreground">2–100</span>
          </div>
          <Input
            id="threshold-n-input"
            type="number"
            min={MIN_THRESHOLD_K}
            max={MAX_HOLDERS_N}
            value={config.n || ''}
            onChange={(e) => handleNChange(e.target.value)}
            aria-invalid={Boolean(validation.errors.n)}
            className="font-mono"
          />
          <input
            type="range"
            aria-label="Total key holders slider"
            min={MIN_THRESHOLD_K}
            max={MAX_HOLDERS_N}
            value={safeN}
            onChange={(e) => handleNChange(e.target.value)}
            className="w-full accent-primary"
          />
          {validation.errors.n && (
            <p className="flex items-center gap-1.5 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{validation.errors.n}</span>
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="threshold-k-input"
              className="flex items-center gap-1.5 text-xs font-medium text-foreground"
            >
              Required Shares (k)
              <Tooltip content="Minimum number of distinct valid shares needed to reconstruct the secret." />
            </label>
            <span className="font-mono text-xs text-muted-foreground">2–{safeN}</span>
          </div>
          <Input
            id="threshold-k-input"
            type="number"
            min={MIN_THRESHOLD_K}
            max={MAX_HOLDERS_N}
            value={config.k || ''}
            onChange={(e) => handleKChange(e.target.value)}
            aria-invalid={Boolean(validation.errors.k)}
            className="font-mono"
          />
          <input
            type="range"
            aria-label="Required threshold slider"
            min={MIN_THRESHOLD_K}
            max={safeN}
            value={safeK}
            onChange={(e) => handleKChange(e.target.value)}
            className="w-full accent-primary"
          />
          {validation.errors.k && (
            <p className="flex items-center gap-1.5 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{validation.errors.k}</span>
            </p>
          )}
        </div>
      </div>

      {!validation.valid && validation.errors.general && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
        >
          {validation.errors.general}
        </div>
      )}

      {/* Compact Calculated Strip */}
      <dl className="grid grid-cols-2 gap-4 border-t border-border/50 pt-4 sm:grid-cols-4">
        <div>
          <dt className="text-[11px] text-muted-foreground">Holders (n)</dt>
          <dd className="font-mono text-lg font-semibold text-foreground">
            {metrics.totalHolders}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted-foreground">Required (k)</dt>
          <dd className="font-mono text-lg font-semibold text-primary">
            {metrics.requiredShares}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted-foreground">Max Degree</dt>
          <dd className="font-mono text-lg font-semibold text-foreground">
            {metrics.polynomialMaxDegree}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted-foreground">Tolerated Offline</dt>
          <dd className="font-mono text-lg font-semibold text-success">
            {metrics.unavailableHoldersTolerated}
          </dd>
        </div>
      </dl>

      <FormulaContainer
        label="Exact Unlocking Combinations C(n, k)"
        formula={`C(${safeN}, ${safeK}) = ${metrics.formattedCombinations}`}
        caption={
          mode === 'beginner'
            ? `Any ${safeK} of ${safeN} holders can unlock the vault (${metrics.formattedCombinations} possible teams).`
            : `Calculated via exact BigInt multiplicative binomial formula over deg(f) <= ${metrics.polynomialMaxDegree}.`
        }
      />

      <ExpandableTechnical title="Why 2 <= k <= n <= 100?">
        These bounds are application-level demonstration limits for responsive UI
        interaction. Mathematically, Shamir&apos;s Secret Sharing supports any{' '}
        <span className="font-mono">2 &le; k &le; n &lt; p</span> over finite field{' '}
        <span className="font-mono">GF(p)</span>.
      </ExpandableTechnical>
    </div>
  );
}
