import { useMemo, useState } from 'react';
import type { Data } from 'plotly.js';
import { AlertCircle } from 'lucide-react';
import { SectionNav } from '@/components/navigation/SectionNav';
import { CRYPTO_LAB_TABS } from '@/components/navigation/sectionTabs';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { Input } from '@/components/ui/Input';
import { SecurityNote } from '@/components/education/SecurityNote';
import { useExplanationMode } from '@/hooks/useExplanationMode';
import { PlotlyGraph } from '@/visualizations/PlotlyGraph';
import {
  EDUCATIONAL_PRIMES,
  generateFiniteFieldShares,
  modAdd,
  modDiv,
  modInverse,
  modMul,
  modNormalize,
  modSub,
} from '@/math/finiteField';
import {
  evaluatePolynomialHorner,
  samplePolynomialCurve,
} from '@/math/polynomials';

type ModOp = 'add' | 'sub' | 'mul' | 'div' | 'inv';

export function FiniteFieldPage() {
  const { mode } = useExplanationMode();

  // Modular calculator state
  const [prime, setPrime] = useState<number>(7);
  const [a, setA] = useState<number>(4);
  const [b, setB] = useState<number>(5);
  const [op, setOp] = useState<ModOp>('mul');

  // Side-by-side polynomial comparison state: f(x) = 2x^2 + 3x + 5 mod 17
  const [compPrime, setCompPrime] = useState<number>(17);
  const [polyCoeffs, setPolyCoeffs] = useState<[number, number, number]>([5, 3, 2]);
  const [holderCount, setHolderCount] = useState<number>(6);

  const calcResult = useMemo(() => {
    try {
      const aNorm = modNormalize(a, prime);
      let value = 0;
      let expr = '';

      if (op === 'add') {
        value = modAdd(a, b, prime);
        expr = `(${a} + ${b}) mod ${prime} = ${value}`;
      } else if (op === 'sub') {
        value = modSub(a, b, prime);
        expr = `(${a} - ${b}) mod ${prime} = ${value}`;
      } else if (op === 'mul') {
        value = modMul(a, b, prime);
        expr = `(${a} × ${b}) mod ${prime} = ${value}`;
      } else if (op === 'div') {
        value = modDiv(a, b, prime);
        const inv = modInverse(b, prime);
        expr = `(${a} ÷ ${b}) mod ${prime} = (${aNorm} × ${inv}) mod ${prime} = ${value}`;
      } else {
        value = modInverse(a, prime);
        expr = `${a}⁻¹ mod ${prime} = ${value} (since ${aNorm} × ${value} ≡ 1 mod ${prime})`;
      }

      return { ok: true as const, value, expr };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : 'Invalid modular operation',
      };
    }
  }, [a, b, op, prime]);

  // Enforce n <= p - 1 for finite-field comparison
  const maxAllowedHolders = compPrime - 1;
  const safeHolders = Math.min(holderCount, maxAllowedHolders);

  const realTraces = useMemo((): Data[] => {
    const curve = samplePolynomialCurve(polyCoeffs, 0, safeHolders + 1, 160);
    const ptsX = Array.from({ length: safeHolders }, (_, i) => i + 1);
    const ptsY = ptsX.map((x) => evaluatePolynomialHorner(polyCoeffs, x));
    return [
      {
        type: 'scatter',
        mode: 'lines',
        name: 'Real Curve f(x)',
        x: curve.x,
        y: curve.y,
        line: { color: '#60A5FA', width: 2.5 },
      },
      {
        type: 'scatter',
        mode: 'markers',
        name: 'Real Shares',
        x: ptsX,
        y: ptsY,
        marker: { color: '#34D399', size: 9 },
      },
      {
        type: 'scatter',
        mode: 'markers',
        name: `Secret (0, ${polyCoeffs[0]})`,
        x: [0],
        y: [polyCoeffs[0]],
        marker: { color: '#FBBF24', size: 11, symbol: 'diamond' },
      },
    ];
  }, [polyCoeffs, safeHolders]);

  const finiteTraces = useMemo((): Data[] => {
    const shares = generateFiniteFieldShares(polyCoeffs, safeHolders, compPrime);
    const secretMod = modNormalize(polyCoeffs[0], compPrime);
    return [
      {
        type: 'scatter',
        mode: 'markers',
        name: `Discrete Shares mod ${compPrime}`,
        x: shares.map((s) => s.x),
        y: shares.map((s) => s.y),
        marker: { color: '#34D399', size: 10, symbol: 'circle' },
        hovertemplate: 'x: %{x}<br>f(x) mod p: %{y}<extra>GF(p)</extra>',
      },
      {
        type: 'scatter',
        mode: 'markers',
        name: `Secret mod ${compPrime} = ${secretMod}`,
        x: [0],
        y: [secretMod],
        marker: { color: '#FBBF24', size: 12, symbol: 'diamond' },
      },
    ];
  }, [polyCoeffs, safeHolders, compPrime]);

  // Circular wheel points (for primes <= 31; compact summary for 101)
  const wheelCount = prime <= 31 ? prime : 16;
  const wheelCx = 130;
  const wheelCy = 130;
  const wheelR = 96;

  return (
    <div className="space-y-8">
      <SectionNav items={CRYPTO_LAB_TABS} ariaLabel="Cryptography Laboratory sections" />

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Finite-Field Arithmetic Playground
          </h2>
          <Badge variant="warning">Small Educational Primes Only</Badge>
        </div>
        <p className="max-w-3xl text-sm text-muted-foreground">
          {mode === 'beginner'
            ? 'Real cryptography does not use decimal numbers that can round off. Instead, it wraps integers cleanly around a prime number like a clock face.'
            : 'Prime finite fields GF(p) provide exact arithmetic with guaranteed multiplicative inverses for every nonzero element, eliminating floating-point side channels.'}
        </p>
      </div>

      {/* Modular Arithmetic Calculator + Circular Wheel */}
      <GlassSurface variant="elevated" className="p-6 sm:p-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="space-y-2">
              <div className="text-xs font-medium text-foreground">
                Select Prime Modulus (p)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {EDUCATIONAL_PRIMES.map((p) => (
                  <Button
                    key={p}
                    type="button"
                    size="sm"
                    variant={prime === p ? 'default' : 'outline'}
                    onClick={() => setPrime(p)}
                    className="font-mono"
                  >
                    p = {p}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <label htmlFor="ff-a" className="text-xs text-muted-foreground">
                  Value a
                </label>
                <Input
                  id="ff-a"
                  type="number"
                  value={a}
                  onChange={(e) => setA(Number.parseInt(e.target.value, 10) || 0)}
                  className="font-mono"
                />
              </div>

              <div className="space-y-1">
                <span className="text-xs text-muted-foreground">Operation</span>
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      { id: 'add', label: '+' },
                      { id: 'sub', label: '-' },
                      { id: 'mul', label: '×' },
                      { id: 'div', label: '÷' },
                      { id: 'inv', label: 'a⁻¹' },
                    ] as const
                  ).map((item) => (
                    <Button
                      key={item.id}
                      type="button"
                      size="sm"
                      variant={op === item.id ? 'default' : 'outline'}
                      onClick={() => setOp(item.id)}
                      className="h-9 px-2.5 font-mono"
                    >
                      {item.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="ff-b" className="text-xs text-muted-foreground">
                  Value b {op === 'inv' ? '(unused)' : ''}
                </label>
                <Input
                  id="ff-b"
                  type="number"
                  disabled={op === 'inv'}
                  value={b}
                  onChange={(e) => setB(Number.parseInt(e.target.value, 10) || 0)}
                  className="font-mono"
                />
              </div>
            </div>

            {calcResult.ok ? (
              <div className="rounded-xl border border-success/40 bg-success/10 p-4 font-mono text-sm text-foreground">
                {calcResult.expr}
              </div>
            ) : (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-xs text-destructive"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{calcResult.error}</span>
              </div>
            )}

            <p className="text-xs leading-relaxed text-muted-foreground">
              {mode === 'beginner'
                ? `In mod ${prime}, dividing by b means multiplying by b's modular inverse—the unique number that multiplies with b to wrap around to 1.`
                : `Because ${prime} is prime, every a ∈ {1, ..., ${prime - 1}} satisfies gcd(a, ${prime}) = 1 and has a unique inverse a⁻¹ via the Extended Euclidean Algorithm.`}
            </p>
          </div>

          {/* Circular Number Wheel */}
          <div className="flex flex-col items-center lg:col-span-5">
            <svg
              viewBox="0 0 260 260"
              className="h-60 w-60 select-none"
              role="img"
              aria-label={`Modular arithmetic wheel for prime ${prime}`}
            >
              <circle
                cx={wheelCx}
                cy={wheelCy}
                r={wheelR}
                fill="none"
                stroke="currentColor"
                strokeOpacity={0.14}
                strokeWidth={1.5}
              />
              {Array.from({ length: wheelCount }, (_, i) => {
                const angle = (i / wheelCount) * Math.PI * 2 - Math.PI / 2;
                const x = wheelCx + wheelR * Math.cos(angle);
                const y = wheelCy + wheelR * Math.sin(angle);
                const isResult = calcResult.ok && prime <= 31 && calcResult.value === i;
                return (
                  <g key={i}>
                    <circle
                      cx={x}
                      cy={y}
                      r={isResult ? 13 : 9}
                      fill={
                        isResult
                          ? 'hsl(var(--primary))'
                          : 'hsl(var(--muted) / 0.8)'
                      }
                    />
                    <text
                      x={x}
                      y={y + 3.5}
                      textAnchor="middle"
                      className={`font-mono text-[10px] ${
                        isResult
                          ? 'fill-primary-foreground font-semibold'
                          : 'fill-foreground'
                      }`}
                    >
                      {prime <= 31 ? i : Math.round((i / wheelCount) * prime)}
                    </text>
                  </g>
                );
              })}
              <text
                x={wheelCx}
                y={wheelCy + 5}
                textAnchor="middle"
                className="fill-foreground font-mono text-sm font-semibold"
              >
                mod {prime}
              </text>
            </svg>
            <span className="text-xs text-muted-foreground">
              {calcResult.ok
                ? `Result wraps to ${calcResult.value} in GF(${prime})`
                : 'Undefined operation'}
            </span>
          </div>
        </div>
      </GlassSurface>

      {/* Side-by-Side Comparison */}
      <GlassSurface variant="clear" className="p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              Real Numbers vs. Finite Field GF({compPrime})
            </h3>
            <p className="text-xs text-muted-foreground">
              Comparing continuous curves against discrete points of{' '}
              <span className="font-mono text-foreground">
                f(x) = {polyCoeffs[2]}x² + {polyCoeffs[1]}x + {polyCoeffs[0]}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span>Prime p:</span>
            {[7, 11, 17, 23, 31].map((p) => (
              <Button
                key={p}
                type="button"
                size="sm"
                variant={compPrime === p ? 'default' : 'outline'}
                onClick={() => setCompPrime(p)}
                className="h-7 px-2 font-mono text-xs"
              >
                {p}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4 text-xs">
          <div className="space-y-1">
            <label className="text-muted-foreground">Secret S (a₀)</label>
            <Input
              type="number"
              value={polyCoeffs[0]}
              onChange={(e) =>
                setPolyCoeffs([Number(e.target.value) || 0, polyCoeffs[1], polyCoeffs[2]])
              }
              className="h-8 font-mono text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="text-muted-foreground">Linear a₁</label>
            <Input
              type="number"
              value={polyCoeffs[1]}
              onChange={(e) =>
                setPolyCoeffs([polyCoeffs[0], Number(e.target.value) || 0, polyCoeffs[2]])
              }
              className="h-8 font-mono text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="text-muted-foreground">Quadratic a₂</label>
            <Input
              type="number"
              value={polyCoeffs[2]}
              onChange={(e) =>
                setPolyCoeffs([polyCoeffs[0], polyCoeffs[1], Number(e.target.value) || 0])
              }
              className="h-8 font-mono text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="text-muted-foreground">
              Shares n (max {maxAllowedHolders})
            </label>
            <Input
              type="number"
              min={2}
              max={maxAllowedHolders}
              value={safeHolders}
              onChange={(e) =>
                setHolderCount(
                  Math.max(2, Math.min(maxAllowedHolders, Number(e.target.value) || 2)),
                )
              }
              className="h-8 font-mono text-xs"
            />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-2">
            <div className="text-xs font-medium text-foreground">
              1. Continuous Real Numbers (Educational Analogy)
            </div>
            <PlotlyGraph
              data={realTraces}
              height={320}
              exportFilename="vault7-real-vs-gf-real"
            />
          </div>
          <div className="space-y-2">
            <div className="text-xs font-medium text-foreground">
              2. Discrete Finite Field GF({compPrime}) (No Connecting Lines)
            </div>
            <PlotlyGraph
              data={finiteTraces}
              height={320}
              exportFilename="vault7-real-vs-gf-finite"
              layout={{
                yaxis: {
                  title: { text: `f(x) mod ${compPrime}` },
                  range: [-1, compPrime],
                },
              }}
            />
          </div>
        </div>

        <SecurityNote title="Educational Primes Only" tone="warning">
          Small primes like {compPrime} are used here so you can verify every number by
          hand. Production Shamir&apos;s Secret Sharing uses large cryptographic primes
          (such as 256-bit+ primes) and enforces n &le; p - 1 so every holder gets a
          distinct nonzero x-coordinate.
        </SecurityNote>
      </GlassSurface>
    </div>
  );
}
