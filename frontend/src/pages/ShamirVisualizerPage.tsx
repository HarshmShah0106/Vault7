import { useMemo, useState } from 'react';
import type { Data } from 'plotly.js';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Dices,
  KeyRound,
  Lock,
  RotateCcw,
  Unlock,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { Input } from '@/components/ui/Input';
import { PlotlyGraph } from '@/visualizations/PlotlyGraph';
import {
  formatNumericValue,
  formatPolynomialExpression,
  generateAlternativeCurves,
  generateRandomEducationalPolynomial,
  generateSyntheticShares,
  reconstructFromSharesLagrange,
} from '@/math/polynomials';
import {
  evaluatePolynomialModP,
  generateFiniteFieldShares,
  nextPrimeGreaterThan,
  reconstructSecretModP,
} from '@/math/finiteField';
import { MAX_HOLDERS_N, MIN_THRESHOLD_K } from '@/utils/combinations';

const CANDIDATE_COLORS = ['#A78BFA', '#F472B6', '#38BDF8', '#FBBF24'];
const CANDIDATE_LAMBDAS_BASE = [-0.08, -0.035, 0.035, 0.08];
const PAGE_SIZE = 28;

function getPolynomialTypeLabel(degree: number): string {
  if (degree === 1) return 'Linear polynomial';
  if (degree === 2) return 'Quadratic polynomial (parabola)';
  if (degree === 3) return 'Cubic polynomial';
  if (degree === 4) return 'Quartic polynomial';
  return `Polynomial of degree at most ${degree}`;
}

function buildInitialPolynomial(degree: number): number[] {
  if (degree === 4) return [7, 1.2, -0.55, 0.14, -0.015];
  return generateRandomEducationalPolynomial(degree);
}

export function ShamirVisualizerPage() {
  const [n, setN] = useState(7);
  const [k, setK] = useState(5);
  const [coeffs, setCoeffs] = useState<number[]>(() => buildInitialPolynomial(4));
  const [selectedIds, setSelectedIds] = useState<number[]>([1, 2, 3, 4]);
  const [viewMode, setViewMode] = useState<'graphical' | 'finite-field'>('graphical');
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [holderPage, setHolderPage] = useState(1);

  const safeN = Math.min(MAX_HOLDERS_N, Math.max(MIN_THRESHOLD_K, n));
  const safeK = Math.min(safeN, Math.max(MIN_THRESHOLD_K, k));
  const degree = safeK - 1;
  const isHighDegree = degree > 8;
  const effectiveView: 'graphical' | 'finite-field' = isHighDegree
    ? 'finite-field'
    : viewMode;

  // Educational prime strictly greater than n
  const prime = useMemo(() => nextPrimeGreaterThan(Math.max(16, safeN)), [safeN]);

  // Integer coefficients for exact finite-field arithmetic
  const ffCoeffs = useMemo(
    () =>
      coeffs.slice(0, degree + 1).map((c, idx) => {
        const rounded = Math.round(c * (idx >= 3 ? 20 : 1));
        return idx === 0 ? Math.abs(Math.round(c)) % prime : rounded;
      }),
    [coeffs, degree, prime],
  );

  // Shares in graphical (real) mode and finite-field mode
  const realShares = useMemo(
    () => generateSyntheticShares(coeffs.slice(0, degree + 1), safeN),
    [coeffs, degree, safeN],
  );

  const ffShares = useMemo(
    () => generateFiniteFieldShares(ffCoeffs, safeN, prime),
    [ffCoeffs, safeN, prime],
  );

  const validSelectedIds = useMemo(
    () => selectedIds.filter((id) => id >= 1 && id <= safeN),
    [selectedIds, safeN],
  );

  const selectedCount = validSelectedIds.length;
  const isUnlocked = selectedCount >= safeK;

  const xMin = -0.8;
  const xMax = Math.max(8, Math.min(safeN + 1, 22));

  // Graphical Reconstruction (Lagrange) vs Ambiguity Q(x) = P(x) + lambda * prod(x - x_i)
  const graphicalResult = useMemo(() => {
    const selectedReal = realShares.filter((s) => validSelectedIds.includes(s.id));

    if (selectedReal.length >= safeK) {
      const recon = reconstructFromSharesLagrange(selectedReal, safeK, xMin, xMax, 240);
      return {
        isReconstructed: true,
        reconstructedSecret: recon.reconstructedSecret,
        allConsistent: recon.allConsistent,
        curve: recon.curve,
        candidates: [],
      };
    }

    const activeX = selectedReal.map((s) => s.x);
    // Scale lambdas gently for lower degrees so intercepts stay visible
    const scale = degree <= 2 ? 12 : degree === 3 ? 3 : 1;
    const lambdas = CANDIDATE_LAMBDAS_BASE.map((l) => l * scale);
    const candidates = generateAlternativeCurves(
      coeffs.slice(0, degree + 1),
      activeX,
      degree,
      xMin,
      xMax,
      lambdas,
      200,
    );

    return {
      isReconstructed: false,
      reconstructedSecret: null,
      allConsistent: true,
      curve: null,
      candidates,
    };
  }, [realShares, validSelectedIds, safeK, xMin, xMax, degree, coeffs]);

  // Finite-Field Reconstruction (exact modular Lagrange)
  const ffResult = useMemo(() => {
    const selectedFF = ffShares.filter((s) => validSelectedIds.includes(s.id));
    if (selectedFF.length >= safeK) {
      return reconstructSecretModP(selectedFF, safeK, prime);
    }
    return null;
  }, [ffShares, validSelectedIds, safeK, prime]);

  // Build Plotly traces
  const traces: Data[] = useMemo(() => {
    if (effectiveView === 'finite-field') {
      const selectedFF = ffShares.filter((s) => validSelectedIds.includes(s.id));
      const data: Data[] = [];

      if (selectedFF.length > 0) {
        data.push({
          type: 'scatter',
          mode: 'markers',
          name: `Selected Shares mod ${prime}`,
          x: selectedFF.map((s) => s.x),
          y: selectedFF.map((s) => s.y),
          marker: { color: '#34D399', size: 11, symbol: 'circle' },
          hovertemplate: 'x: %{x}<br>y mod p: %{y}<extra>Selected Share</extra>',
        });
      }

      if (ffResult) {
        data.push({
          type: 'scatter',
          mode: 'text+markers',
          name: `Reconstructed Secret (${ffResult.reconstructedSecret})`,
          x: [0],
          y: [ffResult.reconstructedSecret],
          text: [`S=${ffResult.reconstructedSecret}`],
          textposition: 'middle right',
          textfont: { color: '#34D399', size: 12 },
          marker: { color: '#34D399', size: 14, symbol: 'diamond' },
          hovertemplate: 'Reconstructed f(0) = %{y} mod ' + prime + '<extra>Secret</extra>',
        });
      } else {
        // Show multiple possible intercepts in GF(p) when < k shares are selected
        const samplePossible = [0, Math.floor(prime / 3), Math.floor((2 * prime) / 3), prime - 1];
        data.push({
          type: 'scatter',
          mode: 'markers',
          name: `Possible Secrets in GF(${prime})`,
          x: samplePossible.map(() => 0),
          y: samplePossible,
          marker: {
            color: '#A78BFA',
            size: 10,
            symbol: 'diamond-open',
            line: { width: 2, color: '#A78BFA' },
          },
          hovertemplate: 'Candidate S = %{y} (every value in GF(' + prime + ') is possible)<extra>Ambiguous</extra>',
        });
      }

      return data;
    }

    // Graphical View over Real Numbers
    const data: Data[] = [];
    const selectedReal = realShares.filter((s) => validSelectedIds.includes(s.id));

    if (!graphicalResult.isReconstructed) {
      // Show multiple valid candidate polynomials Q(x) in muted colors
      graphicalResult.candidates.forEach((cand, idx) => {
        const color = CANDIDATE_COLORS[idx % CANDIDATE_COLORS.length];
        data.push({
          type: 'scatter',
          mode: 'lines',
          name: `Candidate ${idx + 1} (S ≈ ${cand.intercept.toFixed(1)})`,
          x: cand.series.x,
          y: cand.series.y,
          line: { color, width: 2, dash: 'dash' },
          opacity: 0.78,
          hovertemplate: 'x: %{x:.2f}<br>Q(x): %{y:.2f}<extra>Candidate</extra>',
        });
        data.push({
          type: 'scatter',
          mode: 'markers',
          showlegend: false,
          x: [0],
          y: [cand.intercept],
          marker: {
            color,
            size: 10,
            symbol: 'diamond-open',
            line: { width: 2, color },
          },
          hovertemplate: 'Possible secret S = %{y:.2f}<extra>x = 0</extra>',
        });
      });
    } else if (graphicalResult.curve) {
      // Unique reconstructed curve via Lagrange interpolation
      data.push({
        type: 'scatter',
        mode: 'lines',
        name: 'Reconstructed Polynomial',
        x: graphicalResult.curve.x,
        y: graphicalResult.curve.y,
        line: { color: '#34D399', width: 3 },
        hovertemplate: 'x: %{x:.2f}<br>L(x): %{y:.2f}<extra>Reconstructed</extra>',
      });
      data.push({
        type: 'scatter',
        mode: 'text+markers',
        name: `Reconstructed Secret (${formatNumericValue(graphicalResult.reconstructedSecret ?? 0)})`,
        x: [0],
        y: [graphicalResult.reconstructedSecret ?? 0],
        text: [`S = ${formatNumericValue(graphicalResult.reconstructedSecret ?? 0)}`],
        textposition: 'middle right',
        textfont: { color: '#FBBF24', size: 12 },
        marker: {
          color: '#FBBF24',
          size: 14,
          symbol: 'diamond',
          line: { width: 1.5, color: '#78350F' },
        },
        hovertemplate: 'Reconstructed Secret S = %{y:.2f}<extra>x = 0</extra>',
      });
    }

    // Selected share points ONLY (unselected share values remain hidden!)
    if (selectedReal.length > 0) {
      data.push({
        type: 'scatter',
        mode: 'text+markers',
        name: 'Selected Shares',
        x: selectedReal.map((s) => s.x),
        y: selectedReal.map((s) => s.y),
        text: selectedReal.map((s) => `K${s.id}`),
        textposition: 'top center',
        textfont: { color: '#60A5FA', size: 11 },
        marker: {
          color: '#60A5FA',
          size: 11,
          symbol: 'circle',
          line: { width: 1.5, color: '#1E3A8A' },
        },
        hovertemplate: '%{text}: (%{x}, %{y:.2f})<extra>Selected Share</extra>',
      });
    }

    return data;
  }, [
    effectiveView,
    ffShares,
    validSelectedIds,
    prime,
    ffResult,
    realShares,
    graphicalResult,
  ]);

  const handleConfigChange = (nextK: number, nextN: number) => {
    const clampedN = Math.min(MAX_HOLDERS_N, Math.max(MIN_THRESHOLD_K, nextN));
    const clampedK = Math.min(clampedN, Math.max(MIN_THRESHOLD_K, nextK));
    setN(clampedN);
    setK(clampedK);
    setCoeffs(buildInitialPolynomial(clampedK - 1));
    setSelectedIds(Array.from({ length: clampedK - 1 }, (_, i) => i + 1));
    setHolderPage(1);
  };

  const handleGenerateNewSecret = () => {
    setCoeffs(generateRandomEducationalPolynomial(degree));
  };

  const handleReset = () => {
    setSelectedIds([]);
  };

  const selectExactCount = (count: number) => {
    setSelectedIds(Array.from({ length: Math.min(count, safeN) }, (_, i) => i + 1));
  };

  const toggleHolder = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  // Pagination for large holder counts
  const totalPages = Math.max(1, Math.ceil(safeN / PAGE_SIZE));
  const safePage = Math.min(holderPage, totalPages);
  const visibleHolderIds = Array.from(
    { length: Math.min(PAGE_SIZE, safeN - (safePage - 1) * PAGE_SIZE) },
    (_, i) => (safePage - 1) * PAGE_SIZE + i + 1,
  );

  const displayedSecret =
    effectiveView === 'finite-field'
      ? ffResult?.reconstructedSecret
      : graphicalResult.reconstructedSecret;

  const isConsistent =
    effectiveView === 'finite-field'
      ? (ffResult?.allConsistent ?? true)
      : graphicalResult.allConsistent;

  return (
    <div className="space-y-6">
      {/* 1. Concise Heading & Description + Threshold Controls */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Shamir&apos;s Secret Sharing Visualizer
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            {getPolynomialTypeLabel(degree)} ({safeK}-of-{safeN}) — select holders below
            to see why {safeK} shares reconstruct the secret while fewer leave it
            undetermined.
          </p>
        </div>

        {/* 2. Threshold Controls (n, k) + Shortcuts + New Secret / Reset */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs">
            <label htmlFor="sv-k" className="text-muted-foreground">
              k:
            </label>
            <Input
              id="sv-k"
              type="number"
              min={2}
              max={safeN}
              value={safeK}
              onChange={(e) => handleConfigChange(Number(e.target.value) || 2, safeN)}
              className="h-8 w-16 font-mono text-xs"
            />
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <label htmlFor="sv-n" className="text-muted-foreground">
              n:
            </label>
            <Input
              id="sv-n"
              type="number"
              min={2}
              max={100}
              value={safeN}
              onChange={(e) => handleConfigChange(safeK, Number(e.target.value) || 2)}
              className="h-8 w-16 font-mono text-xs"
            />
          </div>

          <Button
            type="button"
            size="sm"
            variant={selectedCount === safeK - 1 ? 'default' : 'outline'}
            onClick={() => selectExactCount(safeK - 1)}
          >
            Select {safeK - 1} shares
          </Button>
          <Button
            type="button"
            size="sm"
            variant={selectedCount === safeK ? 'default' : 'outline'}
            onClick={() => selectExactCount(safeK)}
          >
            Select {safeK} shares
          </Button>

          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={handleGenerateNewSecret}
            title="Generate New Secret"
          >
            <Dices className="h-3.5 w-3.5" />
            Generate New Secret
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
      </div>

      {/* 3. One Large Interactive Polynomial Graph (~70% workspace) */}
      <GlassSurface variant="elevated" className="p-5 sm:p-7 space-y-5">
        {/* Status & View Switch Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={isUnlocked ? 'unlocked' : 'locked'}
                initial={{ scale: 0.9, opacity: 0.6 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0.6 }}
                transition={{ duration: 0.18 }}
                className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                  isUnlocked
                    ? 'border-success/50 bg-success/15 text-success'
                    : 'border-warning/50 bg-warning/15 text-warning'
                }`}
              >
                {isUnlocked ? (
                  <Unlock className="h-4 w-4" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
              </motion.div>
            </AnimatePresence>

            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <span>
                  {isUnlocked
                    ? 'Vault Unlocked (Educational Demo)'
                    : 'Vault Locked (Educational Demo)'}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {selectedCount} / {safeK} shares
                </span>
              </div>
              {isUnlocked && displayedSecret !== null && displayedSecret !== undefined && (
                <div className="font-mono text-xs text-success">
                  Reconstructed synthetic secret: S ={' '}
                  {effectiveView === 'finite-field'
                    ? `${displayedSecret} (mod ${prime})`
                    : formatNumericValue(displayedSecret)}
                  {!isConsistent && ' (inconsistent extra share detected)'}
                </div>
              )}
            </div>
          </div>

          {/* Graphical vs Finite-Field Switch */}
          <div className="flex items-center gap-1 rounded-xl border border-border/60 bg-background/40 p-1 text-xs">
            <button
              type="button"
              disabled={isHighDegree}
              onClick={() => setViewMode('graphical')}
              className={`rounded-lg px-2.5 py-1 transition-colors ${
                effectiveView === 'graphical'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground disabled:opacity-40'
              }`}
            >
              Graphical explanation
            </button>
            <button
              type="button"
              onClick={() => setViewMode('finite-field')}
              className={`rounded-lg px-2.5 py-1 transition-colors ${
                effectiveView === 'finite-field'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Finite-field demonstration
            </button>
          </div>
        </div>

        {isHighDegree && (
          <p className="text-xs text-warning">
            High-degree configuration (degree {degree} &gt; 8): switched to discrete
            finite-field GF({prime}) visualization to avoid real-number floating-point
            instability.
          </p>
        )}

        {/* Primary Plotly Graph */}
        <PlotlyGraph
          data={traces}
          height={470}
          exportFilename={`vault7-shamir-${safeK}-of-${safeN}`}
          layout={{
            xaxis: {
              title: { text: 'x (Key Holder Coordinate)' },
              range: effectiveView === 'finite-field' ? [-0.5, safeN + 0.8] : [xMin, xMax],
            },
            yaxis: {
              title: {
                text:
                  effectiveView === 'finite-field'
                    ? `f(x) mod ${prime}`
                    : 'f(x)',
              },
              ...(effectiveView === 'finite-field' ? { range: [-1, prime] } : {}),
            },
          }}
        />

        {/* 4. Dynamic Explanation */}
        <p className="text-sm leading-relaxed text-foreground/90">
          {isUnlocked
            ? 'Enough independent shares are now available to determine a unique polynomial. Evaluating that polynomial at x = 0 reveals the secret.'
            : selectedCount === 0
              ? `Select key holders below (or click "Select ${safeK - 1} shares") to reveal their points on the graph.`
              : 'Multiple possible curves pass through the available shares. Each curve represents a different possible secret. There is not enough information to identify the original secret.'}
        </p>

        {/* 5. Selectable Key Holder Icons (Unselected values stay hidden!) */}
        <div className="space-y-3 border-t border-border/50 pt-4">
          <div className="flex flex-wrap gap-2">
            {visibleHolderIds.map((id) => {
              const selected = validSelectedIds.includes(id);
              const shareVal =
                effectiveView === 'finite-field'
                  ? evaluatePolynomialModP(ffCoeffs, id, prime)
                  : realShares[id - 1]?.y;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggleHolder(id)}
                  aria-pressed={selected}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-all duration-150 ${
                    selected
                      ? 'border-primary bg-primary/15 text-foreground shadow-sm'
                      : 'border-border/60 bg-background/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                  }`}
                >
                  <KeyRound
                    className={`h-3.5 w-3.5 ${
                      selected ? 'text-primary' : 'text-muted-foreground/60'
                    }`}
                  />
                  <span className="font-mono font-semibold">K{id}</span>
                  {selected && shareVal !== undefined && (
                    <span className="font-mono text-[11px] text-muted-foreground">
                      ({id},{' '}
                      {effectiveView === 'finite-field'
                        ? shareVal
                        : formatNumericValue(shareVal)}
                      )
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Holders {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, safeN)} of {safeN}
              </span>
              <div className="flex gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setHolderPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                >
                  Prev
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setHolderPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </GlassSurface>

      {/* Discreet real-number vs finite-field distinction */}
      <p className="text-xs text-muted-foreground">
        Continuous curves illustrate polynomial reconstruction. Actual Shamir&apos;s
        Secret Sharing uses finite-field arithmetic to provide information-theoretic
        secrecy.
      </p>

      {/* 6. Single Expandable Section: "How does this work?" */}
      <GlassSurface variant="clear" className="overflow-hidden">
        <button
          type="button"
          onClick={() => setHowItWorksOpen((prev) => !prev)}
          aria-expanded={howItWorksOpen}
          className="flex w-full items-center justify-between px-6 py-4 text-left text-sm font-medium text-foreground hover:bg-muted/30"
        >
          <span>How does this work?</span>
          {howItWorksOpen ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          )}
        </button>

        {howItWorksOpen && (
          <div className="space-y-5 border-t border-border/50 px-6 py-5 text-xs leading-relaxed text-muted-foreground">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <div className="font-semibold text-foreground">
                  Step 1: Secret at x = 0
                </div>
                <p className="mt-1">
                  A secret S is encoded as the constant term f(0) of a random polynomial
                  of degree at most k - 1 = {degree}.
                </p>
              </div>
              <div>
                <div className="font-semibold text-foreground">
                  Step 2: Fewer than k shares
                </div>
                <p className="mt-1">
                  Insufficient shares allow infinitely many valid degree {degree} curves
                  (Q(x) = P(x) + &lambda;&Pi;(x - x&#7522;)) with different intercepts at
                  x = 0.
                </p>
              </div>
              <div>
                <div className="font-semibold text-foreground">
                  Step 3: k or more shares
                </div>
                <p className="mt-1">
                  Any k distinct points uniquely determine the polynomial via Lagrange
                  interpolation, revealing S = f(0).
                </p>
              </div>
            </div>

            <div className="space-y-2 border-t border-border/50 pt-4">
              <div className="font-mono text-foreground">
                {formatPolynomialExpression(coeffs.slice(0, degree + 1))}
              </div>
              <p>
                <strong className="text-foreground">Why finite fields?</strong> Real
                numbers suffer floating-point rounding and leak magnitude clues. Wrapping
                all arithmetic modulo a prime p (GF({prime}) in this demo) ensures exact
                arithmetic and uniform distribution over every possible secret.
              </p>
            </div>
          </div>
        )}
      </GlassSurface>
    </div>
  );
}
