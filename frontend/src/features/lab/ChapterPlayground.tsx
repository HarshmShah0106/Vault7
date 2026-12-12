import { useMemo, useState } from 'react';
import type { Data } from 'plotly.js';
import { Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PlotlyGraph } from '@/visualizations/PlotlyGraph';
import { buildPolynomialPlotTraces } from '@/visualizations/polynomialTraces';
import {
  evaluatePolynomialHorner,
  formatPolynomialExpression,
  generateAlternativeCurves,
  generateSyntheticShares,
  getActualPolynomialDegree,
  samplePolynomialCurve,
} from '@/math/polynomials';
import {
  calculateThresholdMetrics,
  MAX_HOLDERS_N,
  MIN_THRESHOLD_K,
} from '@/utils/combinations';

export type ChapterId =
  | 'ch1'
  | 'ch2'
  | 'ch3'
  | 'ch4'
  | 'ch5'
  | 'ch6'
  | 'ch7';

interface ChapterPlaygroundProps {
  chapterId: ChapterId;
}

export function ChapterPlayground({ chapterId }: ChapterPlaygroundProps) {
  // Chapter 1 state
  const [ch1X, setCh1X] = useState(2);

  // Chapter 2 substitution step (0: general, 1: substitute x=0, 2: simplified f(0)=S)
  const [ch2Step, setCh2Step] = useState<0 | 1 | 2>(0);
  const [ch2Secret, setCh2Secret] = useState(6);

  // Chapter 3 linear state: f(x) = a1*x + S
  const [ch3Slope, setCh3Slope] = useState(1.5);
  const [ch3Secret, setCh3Secret] = useState(4);
  const [ch3Selected, setCh3Selected] = useState<number[]>([1]);

  // Chapter 4 quadratic state: f(x) = a2*x^2 + a1*x + S
  const [ch4A2, setCh4A2] = useState(0.5);
  const [ch4A1, setCh4A1] = useState(-1);
  const [ch4Secret, setCh4Secret] = useState(5);
  const [ch4Selected, setCh4Selected] = useState<number[]>([1, 2]);

  // Chapter 5 cubic state
  const [ch5Coeffs, setCh5Coeffs] = useState([5, 1, -0.5, 0.2]);
  const [ch5Selected, setCh5Selected] = useState<number[]>([1, 2, 3]);

  // Chapter 6 quartic 5-of-7 state
  const [ch6Coeffs] = useState([7, 1.2, -0.6, 0.15, -0.02]);
  const [ch6Selected, setCh6Selected] = useState<number[]>([1, 2, 3, 4]);

  // Chapter 7 generalized (k, n)
  const [ch7K, setCh7K] = useState(5);
  const [ch7N, setCh7N] = useState(7);

  const toggleInList = (list: number[], id: number): number[] =>
    list.includes(id) ? list.filter((i) => i !== id) : [...list, id];

  // Chapter 1: Cartesian coordinate plane + f(x) = 2x + 3
  const ch1Data = useMemo((): Data[] => {
    const coeffs = [3, 2];
    const curve = samplePolynomialCurve(coeffs, -3, 6, 120);
    const yVal = evaluatePolynomialHorner(coeffs, ch1X);
    return [
      {
        type: 'scatter',
        mode: 'lines',
        name: 'f(x) = 2x + 3',
        x: curve.x,
        y: curve.y,
        line: { color: '#60A5FA', width: 2.5 },
      },
      {
        type: 'scatter',
        mode: 'text+markers',
        name: `Point (${ch1X}, ${yVal})`,
        x: [ch1X],
        y: [yVal],
        text: [`(${ch1X}, ${yVal})`],
        textposition: 'top center',
        marker: { color: '#34D399', size: 12, symbol: 'circle' },
      },
    ];
  }, [ch1X]);

  // Chapter 2: Secret intercept at x = 0
  const ch2Data = useMemo((): Data[] => {
    const coeffs = [ch2Secret, -1.5, 0.4];
    const curve = samplePolynomialCurve(coeffs, -3, 6, 140);
    const shares = generateSyntheticShares(coeffs, 3);
    return buildPolynomialPlotTraces({
      curve,
      secret: ch2Secret,
      shares,
      selectedShareIds: [1, 2, 3],
    });
  }, [ch2Secret]);

  // Chapter 3: Linear (1 vs 2 points)
  const ch3Traces = useMemo(() => {
    const coeffs = [ch3Secret, ch3Slope];
    const curve = samplePolynomialCurve(coeffs, -2, 6, 120);
    const shares = generateSyntheticShares(coeffs, 3);
    const activeX = shares.filter((s) => ch3Selected.includes(s.id)).map((s) => s.x);
    const alts = generateAlternativeCurves(coeffs, activeX, 1, -2, 6, [-1.5, 1.5], 120);
    return {
      altsCount: alts.length,
      traces: buildPolynomialPlotTraces({
        curve,
        secret: ch3Secret,
        shares,
        selectedShareIds: ch3Selected,
        alternativeCurves: alts,
        hideOriginalCurve: ch3Selected.length < 2,
        hideSecretIntercept: ch3Selected.length < 2,
      }),
    };
  }, [ch3Slope, ch3Secret, ch3Selected]);

  // Chapter 4: Quadratic (2 vs 3 points)
  const ch4Traces = useMemo(() => {
    const coeffs = [ch4Secret, ch4A1, ch4A2];
    const curve = samplePolynomialCurve(coeffs, -2, 6, 150);
    const shares = generateSyntheticShares(coeffs, 4);
    const activeX = shares.filter((s) => ch4Selected.includes(s.id)).map((s) => s.x);
    const alts = generateAlternativeCurves(coeffs, activeX, 2, -2, 6, [-0.9, 0.9], 140);
    const actualDeg = getActualPolynomialDegree(coeffs);
    const vertexX = Math.abs(ch4A2) > 1e-9 ? -ch4A1 / (2 * ch4A2) : null;

    return {
      actualDeg,
      vertexX,
      altsCount: alts.length,
      traces: buildPolynomialPlotTraces({
        curve,
        secret: ch4Secret,
        shares,
        selectedShareIds: ch4Selected,
        alternativeCurves: alts,
        hideOriginalCurve: ch4Selected.length < 3,
        hideSecretIntercept: ch4Selected.length < 3,
      }),
    };
  }, [ch4A2, ch4A1, ch4Secret, ch4Selected]);

  // Chapter 5: Cubic (3 vs 4 points)
  const ch5Traces = useMemo(() => {
    const curve = samplePolynomialCurve(ch5Coeffs, -1.5, 6.5, 160);
    const shares = generateSyntheticShares(ch5Coeffs, 5);
    const activeX = shares.filter((s) => ch5Selected.includes(s.id)).map((s) => s.x);
    const alts = generateAlternativeCurves(ch5Coeffs, activeX, 3, -1.5, 6.5, [-0.25, 0.25], 140);
    return {
      altsCount: alts.length,
      traces: buildPolynomialPlotTraces({
        curve,
        secret: ch5Coeffs[0],
        shares,
        selectedShareIds: ch5Selected,
        alternativeCurves: alts,
        hideOriginalCurve: ch5Selected.length < 4,
        hideSecretIntercept: ch5Selected.length < 4,
      }),
    };
  }, [ch5Coeffs, ch5Selected]);

  // Chapter 6: Quartic (5-of-7)
  const ch6Traces = useMemo(() => {
    const curve = samplePolynomialCurve(ch6Coeffs, -1, 8, 180);
    const shares = generateSyntheticShares(ch6Coeffs, 7);
    const activeX = shares.filter((s) => ch6Selected.includes(s.id)).map((s) => s.x);
    const alts = generateAlternativeCurves(ch6Coeffs, activeX, 4, -1, 8, [-0.08, 0.08], 150);
    return {
      shares,
      altsCount: alts.length,
      traces: buildPolynomialPlotTraces({
        curve,
        secret: ch6Coeffs[0],
        shares,
        selectedShareIds: ch6Selected,
        alternativeCurves: alts,
        hideOriginalCurve: ch6Selected.length < 5,
        hideSecretIntercept: ch6Selected.length < 5,
      }),
    };
  }, [ch6Coeffs, ch6Selected]);

  if (chapterId === 'ch1') {
    const y = evaluatePolynomialHorner([3, 2], ch1X);
    return (
      <div className="space-y-4">
        <PlotlyGraph
          data={ch1Data}
          height={360}
          exportFilename="vault7-ch1-coordinates"
          layout={{ xaxis: { title: { text: 'x (Share Index)' } }, yaxis: { title: { text: 'f(x)' } } }}
        />
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/50 pt-4">
          <div className="flex items-center gap-3">
            <label htmlFor="ch1-x" className="text-xs font-medium text-foreground">
              Input x:
            </label>
            <Input
              id="ch1-x"
              type="number"
              min={-3}
              max={6}
              step={0.5}
              value={ch1X}
              onChange={(e) => setCh1X(Number(e.target.value) || 0)}
              className="w-24 font-mono"
            />
          </div>
          <div className="font-mono text-xs text-foreground">
            f({ch1X}) = 2({ch1X}) + 3 = <span className="text-success font-semibold">{y}</span> &rarr; Share Coordinate ({ch1X}, {y})
          </div>
        </div>
      </div>
    );
  }

  if (chapterId === 'ch2') {
    return (
      <div className="space-y-4">
        <PlotlyGraph
          data={ch2Data}
          height={350}
          exportFilename="vault7-ch2-secret-intercept"
        />
        <div className="space-y-3 border-t border-border/50 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="ch2-s" className="text-xs font-medium text-foreground">
                Synthetic Secret (S):
              </label>
              <input
                id="ch2-s"
                type="range"
                min={-4}
                max={12}
                step={1}
                value={ch2Secret}
                onChange={(e) => setCh2Secret(Number(e.target.value))}
                className="accent-primary"
              />
              <span className="font-mono text-xs font-semibold text-warning">
                {ch2Secret}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => setCh2Step((prev) => ((prev + 1) % 3) as 0 | 1 | 2)}
              >
                <Play className="h-3.5 w-3.5" />
                Animate x = 0 Substitution
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setCh2Step(0)}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-border/50 bg-background/40 p-3.5 font-mono text-xs text-foreground">
            {ch2Step === 0 && (
              <span>f(x) = {ch2Secret} - 1.5x + 0.4x²</span>
            )}
            {ch2Step === 1 && (
              <span>f(0) = {ch2Secret} - 1.5(0) + 0.4(0)²</span>
            )}
            {ch2Step === 2 && (
              <span className="text-warning font-semibold">
                f(0) = {ch2Secret} = S (Every x term vanishes at x = 0!)
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (chapterId === 'ch3') {
    return (
      <div className="space-y-4">
        <PlotlyGraph
          data={ch3Traces.traces}
          height={350}
          exportFilename="vault7-ch3-linear"
        />
        <div className="grid gap-4 border-t border-border/50 pt-4 sm:grid-cols-2">
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span>Slope (a₁):</span>
              <span className="font-mono">{ch3Slope}</span>
            </div>
            <input
              type="range"
              aria-label="Linear slope"
              min={-3}
              max={3}
              step={0.5}
              value={ch3Slope}
              onChange={(e) => setCh3Slope(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="flex justify-between">
              <span>Synthetic Secret (S):</span>
              <span className="font-mono text-warning">{ch3Secret}</span>
            </div>
            <input
              type="range"
              aria-label="Linear secret"
              min={-2}
              max={10}
              step={1}
              value={ch3Secret}
              onChange={(e) => setCh3Secret(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
          <div className="space-y-2">
            <div className="text-xs font-medium text-foreground">
              Select shares ({ch3Selected.length} of 2 needed):
            </div>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3].map((id) => (
                <Button
                  key={id}
                  type="button"
                  size="sm"
                  variant={ch3Selected.includes(id) ? 'default' : 'outline'}
                  onClick={() => setCh3Selected((prev) => toggleInList(prev, id))}
                >
                  Share #{id}
                </Button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              {ch3Selected.length >= 2
                ? 'Unique line determined (2-of-n threshold satisfied).'
                : 'One point permits infinitely many lines with different y-intercepts.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (chapterId === 'ch4') {
    return (
      <div className="space-y-4">
        <PlotlyGraph
          data={ch4Traces.traces}
          height={350}
          exportFilename="vault7-ch4-quadratic"
        />
        <div className="grid gap-4 border-t border-border/50 pt-4 sm:grid-cols-2">
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span>Quadratic a₂ (concavity):</span>
              <span className="font-mono">{ch4A2}</span>
            </div>
            <input
              type="range"
              aria-label="Quadratic a2"
              min={-1.5}
              max={1.5}
              step={0.25}
              value={ch4A2}
              onChange={(e) => setCh4A2(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="flex justify-between">
              <span>Linear a₁:</span>
              <span className="font-mono">{ch4A1}</span>
            </div>
            <input
              type="range"
              aria-label="Linear a1"
              min={-3}
              max={3}
              step={0.5}
              value={ch4A1}
              onChange={(e) => setCh4A1(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="flex justify-between">
              <span>Secret S:</span>
              <span className="font-mono text-warning">{ch4Secret}</span>
            </div>
            <input
              type="range"
              aria-label="Quadratic secret"
              min={-2}
              max={10}
              step={1}
              value={ch4Secret}
              onChange={(e) => setCh4Secret(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-medium text-foreground">
              Select shares ({ch4Selected.length} of 3 needed for 3-of-n):
            </div>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4].map((id) => (
                <Button
                  key={id}
                  type="button"
                  size="sm"
                  variant={ch4Selected.includes(id) ? 'default' : 'outline'}
                  onClick={() => setCh4Selected((prev) => toggleInList(prev, id))}
                >
                  Share #{id}
                </Button>
              ))}
            </div>
            <div className="space-y-1 text-muted-foreground">
              <div>
                Actual degree: <span className="font-mono text-foreground">{ch4Traces.actualDeg}</span>
                {ch4Traces.actualDeg < 2 && ' (a₂ = 0 reduces parabola to a line/constant)'}
              </div>
              {ch4Traces.vertexX !== null && (
                <div>
                  Vertex x = <span className="font-mono text-foreground">{ch4Traces.vertexX.toFixed(2)}</span>{' '}
                  ({ch4A2 > 0 ? 'opens upward' : 'opens downward'})
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (chapterId === 'ch5') {
    return (
      <div className="space-y-4">
        <PlotlyGraph
          data={ch5Traces.traces}
          height={350}
          exportFilename="vault7-ch5-cubic"
        />
        <div className="grid gap-4 border-t border-border/50 pt-4 sm:grid-cols-2">
          <div className="grid grid-cols-2 gap-2 text-xs">
            {['S (a₀)', 'a₁', 'a₂', 'a₃'].map((label, idx) => (
              <div key={label} className="space-y-1">
                <label className="text-muted-foreground">{label}</label>
                <Input
                  type="number"
                  step={0.1}
                  value={ch5Coeffs[idx]}
                  onChange={(e) => {
                    const next = [...ch5Coeffs];
                    next[idx] = Number(e.target.value) || 0;
                    setCh5Coeffs(next);
                  }}
                  className="h-8 font-mono text-xs"
                />
              </div>
            ))}
          </div>
          <div className="space-y-2 text-xs">
            <div className="font-medium text-foreground">
              Select shares ({ch5Selected.length} of 4 needed for 4-of-n):
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[1, 2, 3, 4, 5].map((id) => (
                <Button
                  key={id}
                  type="button"
                  size="sm"
                  variant={ch5Selected.includes(id) ? 'default' : 'outline'}
                  onClick={() => setCh5Selected((prev) => toggleInList(prev, id))}
                >
                  #{id}
                </Button>
              ))}
            </div>
            <p className="text-muted-foreground">
              {ch5Selected.length >= 4
                ? '4 distinct shares uniquely lock in this degree-3 cubic polynomial.'
                : 'With 3 or fewer shares, multiple cubic curves pass through the same points.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (chapterId === 'ch6') {
    return (
      <div className="space-y-4">
        <PlotlyGraph
          data={ch6Traces.traces}
          height={360}
          exportFilename="vault7-ch6-quartic-5-of-7"
        />
        <div className="space-y-3 border-t border-border/50 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-foreground">
              Select any 5 of 7 holders ({ch6Selected.length} / 5 selected):
            </span>
            <span className="font-mono text-muted-foreground">
              {formatPolynomialExpression(ch6Coeffs)}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {ch6Traces.shares.map((s) => (
              <Button
                key={s.id}
                type="button"
                size="sm"
                variant={ch6Selected.includes(s.id) ? 'default' : 'outline'}
                onClick={() => setCh6Selected((prev) => toggleInList(prev, s.id))}
              >
                Holder #{s.id} ({s.x}, {s.y.toFixed(1)})
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {ch6Selected.length >= 5
              ? 'Threshold satisfied! Any 5 distinct valid shares—not only the first 5—uniquely determine this degree-4 polynomial.'
              : `Only ${ch6Selected.length} selected. Fewer than 5 shares leave multiple candidate degree-4 curves with different secrets.`}
          </p>
        </div>
      </div>
    );
  }

  // Chapter 7: Generalized (k, n)
  const safeN = Math.min(MAX_HOLDERS_N, Math.max(MIN_THRESHOLD_K, ch7N));
  const safeK = Math.min(safeN, Math.max(MIN_THRESHOLD_K, ch7K));
  const metrics = calculateThresholdMetrics(safeK, safeN);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border/50 bg-background/40 p-5 font-mono text-sm text-foreground">
        f(x) = S + &Sigma;<sub>i=1..{safeK - 1}</sub> a<sub>i</sub>x<sup>i</sup>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <label htmlFor="ch7-n">Total Holders (n)</label>
            <span className="font-mono">{safeN}</span>
          </div>
          <input
            id="ch7-n"
            type="range"
            min={2}
            max={100}
            value={safeN}
            onChange={(e) => setCh7N(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <label htmlFor="ch7-k">Required Shares (k)</label>
            <span className="font-mono text-primary">{safeK}</span>
          </div>
          <input
            id="ch7-k"
            type="range"
            min={2}
            max={safeN}
            value={safeK}
            onChange={(e) => setCh7K(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-4 border-t border-border/50 pt-4 sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted-foreground">Max Degree (k - 1)</dt>
          <dd className="font-mono text-lg font-semibold text-foreground">
            {metrics.polynomialMaxDegree}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Tolerated Offline (n - k)</dt>
          <dd className="font-mono text-lg font-semibold text-success">
            {metrics.unavailableHoldersTolerated}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-xs text-muted-foreground">Unlocking Teams C(n, k)</dt>
          <dd className="break-all font-mono text-base font-semibold text-primary">
            {metrics.formattedCombinations}
          </dd>
        </div>
      </dl>
    </div>
  );
}
