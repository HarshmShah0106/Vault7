import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { PlotlyGraph } from '@/visualizations/PlotlyGraph';
import { buildPolynomialPlotTraces } from '@/visualizations/polynomialTraces';
import {
  formatPolynomialExpression,
  generateAlternativeCurves,
  generateSyntheticShares,
  samplePolynomialCurve,
} from '@/math/polynomials';
import { useExplanationMode } from '@/hooks/useExplanationMode';

interface GuidedFourVsFiveDemoProps {
  k?: number;
  n?: number;
}

const DEFAULT_QUARTIC_COEFFS = [7, 1.2, -0.55, 0.14, -0.015];

export function GuidedFourVsFiveDemo({ k = 5, n = 7 }: GuidedFourVsFiveDemoProps) {
  const { mode } = useExplanationMode();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  const degree = Math.max(1, k - 1);
  const coeffs = useMemo(() => {
    if (k === 5) return DEFAULT_QUARTIC_COEFFS;
    const arr = new Array<number>(degree + 1).fill(0);
    arr[0] = 7;
    if (degree >= 1) arr[1] = 1.2;
    if (degree >= 2) arr[2] = -0.5;
    if (degree >= 3) arr[3] = 0.12;
    if (degree >= 4) arr[4] = -0.015;
    for (let i = 5; i <= degree; i += 1) {
      arr[i] = 0.002 * (i % 2 === 0 ? -1 : 1);
    }
    return arr;
  }, [k, degree]);

  const shares = useMemo(() => generateSyntheticShares(coeffs, Math.min(n, 15)), [coeffs, n]);
  const insufficientIds = useMemo(
    () => shares.slice(0, k - 1).map((s) => s.id),
    [shares, k],
  );
  const sufficientIds = useMemo(
    () => shares.slice(0, k).map((s) => s.id),
    [shares, k],
  );

  const selectedIds = useMemo(
    () => (step <= 2 ? [] : step === 3 ? insufficientIds : sufficientIds),
    [step, insufficientIds, sufficientIds],
  );
  const xMax = Math.max(8, shares.length + 1);
  const curve = useMemo(() => samplePolynomialCurve(coeffs, -1, xMax, 180), [coeffs, xMax]);

  const activeX = shares.filter((s) => selectedIds.includes(s.id)).map((s) => s.x);
  const altCurves = useMemo(() => {
    if (step !== 3) return [];
    return generateAlternativeCurves(coeffs, activeX, degree, -1, xMax, [-0.08, -0.04, 0.04, 0.08], 160);
  }, [step, coeffs, activeX, degree, xMax]);

  const traces = useMemo(
    () =>
      buildPolynomialPlotTraces({
        curve,
        secret: coeffs[0],
        shares: step === 1 ? [] : shares,
        selectedShareIds: selectedIds,
        alternativeCurves: altCurves,
        hideOriginalCurve: step === 3,
        hideSecretIntercept: step === 3,
        discreteOnly: degree > 8,
      }),
    [curve, coeffs, step, shares, selectedIds, altCurves, degree],
  );

  const stepTitles: Record<1 | 2 | 3 | 4 | 5, string> = {
    1: `Step 1: Create synthetic degree-${degree} polynomial`,
    2: `Step 2: Generate ${n} example shares`,
    3: `Step 3: Select ${k - 1} holders (Ambiguity)`,
    4: `Step 4: Add a ${k}th holder (Unique curve)`,
    5: `Step 5: Compare ${k - 1} vs ${k} shares`,
  };

  return (
    <GlassSurface variant="elevated" className="p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-primary">
            Guided {k - 1}-versus-{k} Demonstration ({k}-of-{n})
          </div>
          <h3 className="text-lg font-semibold text-foreground">{stepTitles[step]}</h3>
        </div>

        <div className="flex items-center gap-1.5">
          {([1, 2, 3, 4, 5] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(s)}
              className={`h-8 w-8 rounded-lg font-mono text-xs transition-colors ${
                step === s
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted/50 text-muted-foreground hover:text-foreground'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <PlotlyGraph
        data={traces}
        height={380}
        exportFilename={`vault7-guided-${k - 1}-vs-${k}-step-${step}`}
      />

      {/* Step Narrative */}
      <div className="space-y-3 rounded-xl border border-border/50 bg-background/40 p-4 text-sm">
        {step === 1 && (
          <div className="space-y-1.5">
            <div className="font-mono text-xs text-primary">
              {formatPolynomialExpression(coeffs)}
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {mode === 'beginner'
                ? `We start with a degree-${degree} curve whose height at x = 0 is our synthetic secret S = ${coeffs[0]}.`
                : `Constructed P(x) of degree at most ${degree} with constant term a_0 = S = ${coeffs[0]}.`}
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">
              Evaluating P(x) at {shares.length} distinct nonzero x-coordinates produces
              the synthetic share pairs:
            </p>
            <div className="flex flex-wrap gap-2">
              {shares.map((s) => (
                <span
                  key={s.id}
                  className="rounded-lg border border-border/60 bg-muted/40 px-2.5 py-1 font-mono text-xs text-foreground"
                >
                  #{s.id}: ({s.x}, {s.y.toFixed(2)})
                </span>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <p className="text-xs leading-relaxed text-muted-foreground">
            {mode === 'beginner'
              ? `With ${k - 1} shares selected, the original curve and secret are hidden. Notice how all ${altCurves.length} purple dashed curves pass through the exact same ${k - 1} green points—yet each crosses x = 0 at a different possible secret!`
              : `With m = ${k - 1} <= ${degree} points, Q(x) = P(x) + λ * prod(x - x_i) matches P(x) at all ${k - 1} shares while shifting Q(0) whenever λ != 0.`}
          </p>
        )}

        {step === 4 && (
          <p className="text-xs leading-relaxed text-muted-foreground">
            {mode === 'beginner'
              ? `Adding Share #${k} eliminates every incompatible candidate curve. Only one degree-${degree} curve passes through all ${k} points, revealing the synthetic secret S = ${coeffs[0]}.`
              : `Adding the ${k}th independent point (x_${k}, y_${k}) yields d + 1 = ${k} constraints, uniquely determining P(x) and recovering f(0) = ${coeffs[0]}.`}
          </p>
        )}

        {step === 5 && (
          <div className="grid gap-4 sm:grid-cols-2 text-xs">
            <div className="rounded-lg border border-warning/40 bg-warning/10 p-3 space-y-1">
              <div className="font-semibold text-foreground">{k - 1} Shares</div>
              <ul className="list-disc pl-4 text-muted-foreground space-y-0.5">
                <li>Insufficient independent points</li>
                <li>Multiple valid polynomials</li>
                <li>Secret not uniquely determined</li>
              </ul>
            </div>
            <div className="rounded-lg border border-success/40 bg-success/10 p-3 space-y-1">
              <div className="font-semibold text-foreground">{k} Shares</div>
              <ul className="list-disc pl-4 text-muted-foreground space-y-0.5">
                <li>Sufficient independent points</li>
                <li>Unique polynomial of degree &le; {degree}</li>
                <li>Synthetic secret can be determined</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setStep((prev) => Math.max(1, prev - 1) as 1 | 2 | 3 | 4 | 5)}
          disabled={step === 1}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>

        <div className="flex gap-2">
          <Button type="button" size="sm" variant="ghost" onClick={() => setStep(1)}>
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => setStep((prev) => Math.min(5, prev + 1) as 1 | 2 | 3 | 4 | 5)}
            disabled={step === 5}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </GlassSurface>
  );
}
