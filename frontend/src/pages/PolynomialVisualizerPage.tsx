import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Dices, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { SectionNav } from '@/components/navigation/SectionNav';
import { CRYPTO_LAB_TABS } from '@/components/navigation/sectionTabs';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { Input } from '@/components/ui/Input';
import { SecurityNote } from '@/components/education/SecurityNote';
import { GuidedFourVsFiveDemo } from '@/features/lab/GuidedFourVsFiveDemo';
import { useExplanationMode } from '@/hooks/useExplanationMode';
import { PlotlyGraph } from '@/visualizations/PlotlyGraph';
import { buildPolynomialPlotTraces } from '@/visualizations/polynomialTraces';
import {
  assessNumericalStability,
  formatNumericValue,
  formatPolynomialExpression,
  generateAlternativeCurves,
  generateRandomEducationalPolynomial,
  generateSyntheticShares,
  getActualPolynomialDegree,
  resizeCoefficients,
  samplePolynomialCurve,
} from '@/math/polynomials';
import { MAX_HOLDERS_N, MIN_THRESHOLD_K } from '@/utils/combinations';

type PresetDegree = 1 | 2 | 3 | 4 | 5;

const DEGREE_PRESETS: Array<{ label: string; degree: PresetDegree; coeffs: number[] }> = [
  { label: 'Linear (d=1)', degree: 1, coeffs: [4, 1.5] },
  { label: 'Quadratic (d=2)', degree: 2, coeffs: [5, -1, 0.5] },
  { label: 'Cubic (d=3)', degree: 3, coeffs: [5, 1, -0.5, 0.15] },
  { label: 'Quartic (d=4)', degree: 4, coeffs: [7, 1.2, -0.55, 0.14, -0.015] },
  { label: 'Quintic (d=5)', degree: 5, coeffs: [6, 0.8, -0.4, 0.12, -0.02, 0.002] },
];

export function PolynomialVisualizerPage() {
  const { mode } = useExplanationMode();

  // Integrated dynamic threshold (k, n) with default 5-of-7 (degree 4)
  const [k, setK] = useState(5);
  const [n, setN] = useState(7);
  const [coeffs, setCoeffs] = useState<number[]>([7, 1.2, -0.55, 0.14, -0.015]);
  const [selectedIds, setSelectedIds] = useState<number[]>([1, 2, 3, 4]);
  const [ambiguityLambda, setAmbiguityLambda] = useState(0.06);
  const [showAmbiguity, setShowAmbiguity] = useState(true);
  const [xMin, setXMin] = useState(-1);
  const [xMax, setXMax] = useState(8);
  const [controlsOpen, setControlsOpen] = useState(true);
  const [activeView, setActiveView] = useState<'explorer' | 'guided'>('explorer');

  const maxDegree = Math.max(1, k - 1);
  const activeCoeffs = useMemo(
    () => resizeCoefficients(coeffs, maxDegree),
    [coeffs, maxDegree],
  );
  const actualDegree = getActualPolynomialDegree(activeCoeffs);

  const shares = useMemo(
    () => generateSyntheticShares(activeCoeffs, n),
    [activeCoeffs, n],
  );
  const validSelectedIds = useMemo(
    () => selectedIds.filter((id) => id >= 1 && id <= n),
    [selectedIds, n],
  );
  const activeX = useMemo(
    () => shares.filter((s) => validSelectedIds.includes(s.id)).map((s) => s.x),
    [shares, validSelectedIds],
  );

  const curve = useMemo(
    () => samplePolynomialCurve(activeCoeffs, xMin, xMax, 240),
    [activeCoeffs, xMin, xMax],
  );

  const stability = useMemo(
    () => assessNumericalStability(maxDegree, curve),
    [maxDegree, curve],
  );

  const altCurves = useMemo(() => {
    if (!showAmbiguity || stability.recommendDiscrete) return [];
    const lambdas =
      Math.abs(ambiguityLambda) > 1e-12
        ? [-ambiguityLambda, ambiguityLambda]
        : [];
    return generateAlternativeCurves(
      activeCoeffs,
      activeX,
      maxDegree,
      xMin,
      xMax,
      lambdas,
      180,
    );
  }, [
    showAmbiguity,
    stability.recommendDiscrete,
    ambiguityLambda,
    activeCoeffs,
    activeX,
    maxDegree,
    xMin,
    xMax,
  ]);

  const traces = useMemo(
    () =>
      buildPolynomialPlotTraces({
        curve,
        secret: activeCoeffs[0],
        shares: shares.slice(0, 30), // Keep graph markers readable for huge n
        selectedShareIds: validSelectedIds,
        alternativeCurves: altCurves,
        discreteOnly: stability.recommendDiscrete,
      }),
    [curve, activeCoeffs, shares, validSelectedIds, altCurves, stability.recommendDiscrete],
  );

  const handleThresholdKChange = (nextK: number) => {
    const clampedN = Math.min(MAX_HOLDERS_N, Math.max(MIN_THRESHOLD_K, n));
    const clampedK = Math.min(clampedN, Math.max(MIN_THRESHOLD_K, nextK));
    setK(clampedK);
    setCoeffs((prev) => resizeCoefficients(prev, clampedK - 1));
  };

  const handleThresholdNChange = (nextN: number) => {
    const clampedN = Math.min(MAX_HOLDERS_N, Math.max(MIN_THRESHOLD_K, nextN));
    setN(clampedN);
    if (k > clampedN) {
      setK(clampedN);
      setCoeffs((prev) => resizeCoefficients(prev, clampedN - 1));
    }
    setXMax(Math.max(8, Math.min(clampedN + 1, 20)));
  };

  const handlePreset = (preset: (typeof DEGREE_PRESETS)[number]) => {
    const nextK = preset.degree + 1;
    setK(nextK);
    setN((prev) => Math.max(prev, nextK + 2));
    setCoeffs(preset.coeffs);
    setSelectedIds(Array.from({ length: preset.degree }, (_, i) => i + 1));
  };

  const handleRandomize = () => {
    setCoeffs(generateRandomEducationalPolynomial(maxDegree));
  };

  const handleResetCoeffs = () => {
    setCoeffs(resizeCoefficients([7, 1.2, -0.55, 0.14, -0.015], maxDegree));
  };

  const toggleShare = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="space-y-8">
      <SectionNav items={CRYPTO_LAB_TABS} ariaLabel="Cryptography Laboratory sections" />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Polynomial Visualizer
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Explore synthetic secret polynomials, coefficient sensitivity, and why fewer
            than <span className="font-mono">k</span> shares leave the secret ambiguous.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant={activeView === 'explorer' ? 'default' : 'outline'}
            onClick={() => setActiveView('explorer')}
          >
            Interactive Explorer
          </Button>
          <Button
            type="button"
            size="sm"
            variant={activeView === 'guided' ? 'default' : 'outline'}
            onClick={() => setActiveView('guided')}
          >
            Guided 4-vs-5 Demo
          </Button>
        </div>
      </div>

      {activeView === 'guided' ? (
        <GuidedFourVsFiveDemo k={k} n={n} />
      ) : (
        <div className="space-y-6">
          {/* Graph-First Primary Surface */}
          <GlassSurface variant="elevated" className="p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="font-mono text-xs text-primary">
                  {maxDegree <= 6
                    ? formatPolynomialExpression(activeCoeffs)
                    : `Degree ${maxDegree} synthetic polynomial (S = ${activeCoeffs[0]})`}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span>
                    Threshold:{' '}
                    <strong className="font-mono text-foreground">
                      {k}-of-{n}
                    </strong>
                  </span>
                  <span>·</span>
                  <span>
                    Configured max degree:{' '}
                    <strong className="font-mono text-foreground">{maxDegree}</strong>
                  </span>
                  <span>·</span>
                  <span>
                    Actual degree:{' '}
                    <strong className="font-mono text-foreground">{actualDegree}</strong>
                  </span>
                  {actualDegree < maxDegree && (
                    <Badge variant="warning">Leading coefficient is 0</Badge>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" size="sm" variant="outline" onClick={handleRandomize}>
                  <Dices className="h-3.5 w-3.5" />
                  Randomize
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={handleResetCoeffs}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Coeffs
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setControlsOpen((prev) => !prev)}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  {controlsOpen ? 'Hide Controls' : 'Show Controls'}
                  {controlsOpen ? (
                    <ChevronDown className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                </Button>
              </div>
            </div>

            {stability.warningMessage && (
              <SecurityNote title="Numerical Precision Safeguard" tone="warning">
                {stability.warningMessage}
              </SecurityNote>
            )}

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Primary Graph */}
              <div className={controlsOpen ? 'lg:col-span-8' : 'lg:col-span-12'}>
                <PlotlyGraph
                  data={traces}
                  height={460}
                  exportFilename="vault7-polynomial-visualizer"
                  onReset={() => {
                    setXMin(-1);
                    setXMax(Math.max(8, Math.min(n + 1, 20)));
                  }}
                  layout={{
                    xaxis: {
                      title: { text: 'x (Share Index)' },
                      range: [xMin, xMax],
                    },
                    yaxis: {
                      title: { text: 'f(x)' },
                    },
                  }}
                />

                {/* Ambiguity & Share Participation Bar */}
                <div className="mt-4 space-y-3 border-t border-border/50 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="font-medium text-foreground">
                      Participating Shares ({validSelectedIds.length} / {k} required):
                    </span>
                    <span className="font-mono text-muted-foreground">
                      {validSelectedIds.length >= k
                        ? 'Unique polynomial determined'
                        : `${k - validSelectedIds.length} more needed — ${altCurves.length > 0 ? 'candidate curves active' : 'toggle shares below'}`}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {shares.slice(0, 24).map((s) => {
                      const active = validSelectedIds.includes(s.id);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => toggleShare(s.id)}
                          className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                            active
                              ? 'border-success/60 bg-success/15 text-foreground'
                              : 'border-border/60 bg-background/30 text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          #{s.id} ({s.x}, {formatNumericValue(s.y)})
                        </button>
                      );
                    })}
                    {shares.length > 24 && (
                      <span className="px-2 py-1 text-xs text-muted-foreground">
                        +{shares.length - 24} more holders
                      </span>
                    )}
                  </div>

                  {validSelectedIds.length > 0 && validSelectedIds.length < k && !stability.recommendDiscrete && (
                    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border/50 bg-background/40 px-4 py-2.5 text-xs">
                      <label className="flex items-center gap-2 font-medium text-foreground">
                        <input
                          type="checkbox"
                          checked={showAmbiguity}
                          onChange={(e) => setShowAmbiguity(e.target.checked)}
                          className="accent-primary"
                        />
                        Show Candidate Curves Q(x) = P(x) + &lambda;&Pi;(x - x&#7522;)
                      </label>
                      {showAmbiguity && (
                        <div className="flex flex-1 items-center gap-3 min-w-[200px]">
                          <span className="text-muted-foreground">&lambda;:</span>
                          <input
                            type="range"
                            aria-label="Ambiguity lambda slider"
                            min={0.01}
                            max={0.5}
                            step={0.01}
                            value={ambiguityLambda}
                            onChange={(e) => setAmbiguityLambda(Number(e.target.value))}
                            className="flex-1 accent-primary"
                          />
                          <span className="font-mono">{ambiguityLambda}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Collapsible Parameter Panel */}
              {controlsOpen && (
                <div className="space-y-5 border-t border-border/50 pt-5 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-foreground">Presets</div>
                    <div className="flex flex-wrap gap-1.5">
                      {DEGREE_PRESETS.map((preset) => (
                        <Button
                          key={preset.degree}
                          type="button"
                          size="sm"
                          variant={maxDegree === preset.degree ? 'default' : 'outline'}
                          onClick={() => handlePreset(preset)}
                          className="h-7 px-2.5 text-xs"
                        >
                          {preset.label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Dynamic Threshold (k, n) */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <label htmlFor="pv-k" className="text-muted-foreground">
                        Threshold (k)
                      </label>
                      <Input
                        id="pv-k"
                        type="number"
                        min={2}
                        max={n}
                        value={k}
                        onChange={(e) => handleThresholdKChange(Number(e.target.value) || 2)}
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="pv-n" className="text-muted-foreground">
                        Holders (n)
                      </label>
                      <Input
                        id="pv-n"
                        type="number"
                        min={k}
                        max={100}
                        value={n}
                        onChange={(e) => handleThresholdNChange(Number(e.target.value) || 2)}
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                  </div>

                  {/* Domain controls */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <label htmlFor="pv-xmin" className="text-muted-foreground">
                        Domain Min
                      </label>
                      <Input
                        id="pv-xmin"
                        type="number"
                        value={xMin}
                        onChange={(e) => setXMin(Number(e.target.value) || -2)}
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="pv-xmax" className="text-muted-foreground">
                        Domain Max
                      </label>
                      <Input
                        id="pv-xmax"
                        type="number"
                        value={xMax}
                        onChange={(e) =>
                          setXMax(Math.max(xMin + 2, Number(e.target.value) || 8))
                        }
                        className="h-8 font-mono text-xs"
                      />
                    </div>
                  </div>

                  {/* Dynamic Coefficient Editor */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-foreground">
                        Coefficients (deg &le; {maxDegree})
                      </span>
                      <span className="font-mono text-warning">
                        S = {activeCoeffs[0]}
                      </span>
                    </div>
                    <div className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
                      {activeCoeffs.map((val, idx) => (
                        <div key={idx} className="space-y-1 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor={`coef-${idx}`}
                              className="font-mono text-muted-foreground"
                            >
                              {idx === 0 ? 'a₀ (Secret S)' : `a${idx} (x^${idx})`}
                            </label>
                            <Input
                              id={`coef-${idx}`}
                              type="number"
                              step={idx >= 3 ? 0.05 : 0.25}
                              value={val}
                              onChange={(e) => {
                                const next = [...activeCoeffs];
                                next[idx] = Number(e.target.value) || 0;
                                setCoeffs(next);
                              }}
                              className="h-7 w-20 font-mono text-xs"
                            />
                          </div>
                          <input
                            type="range"
                            aria-label={idx === 0 ? 'Synthetic secret slider' : `Coefficient a${idx}`}
                            min={idx === 0 ? -10 : -5}
                            max={idx === 0 ? 20 : 5}
                            step={idx >= 3 ? 0.05 : 0.25}
                            value={Math.max(-10, Math.min(20, val))}
                            onChange={(e) => {
                              const next = [...activeCoeffs];
                              next[idx] = Number(e.target.value);
                              setCoeffs(next);
                            }}
                            className="w-full accent-primary"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </GlassSurface>

          {/* Contextual Explanation */}
          <GlassSurface variant="clear" className="p-5 text-xs leading-relaxed text-muted-foreground">
            {mode === 'beginner' ? (
              <p>
                <strong className="text-foreground">Why do candidate curves appear?</strong>{' '}
                When fewer than <span className="font-mono">k = {k}</span> shares are
                selected, infinitely many degree-{maxDegree} curves can pass through the
                same green points while crossing the vertical axis at different secrets.
                Select {k} shares to lock in the unique curve.
              </p>
            ) : (
              <p>
                <strong className="text-foreground">Uniqueness Theorem:</strong> Two
                distinct polynomials of degree at most <span className="font-mono">d</span>{' '}
                cannot agree at more than <span className="font-mono">d</span> distinct
                points over a field. Note that setting a leading coefficient to zero
                reduces the actual degree of this synthetic example, but does not alter
                the configured threshold <span className="font-mono">k</span> of a Shamir
                vault.
              </p>
            )}
          </GlassSurface>
        </div>
      )}
    </div>
  );
}
