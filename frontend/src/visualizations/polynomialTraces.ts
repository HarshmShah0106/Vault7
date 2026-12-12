import type { Data } from 'plotly.js';
import type { AlternativeCurve, CurveSeries, SyntheticShare } from '@/math/polynomials';

export interface PolynomialPlotTraceOptions {
  curve: CurveSeries;
  secret: number;
  shares: SyntheticShare[];
  selectedShareIds: number[];
  alternativeCurves?: AlternativeCurve[];
  hideOriginalCurve?: boolean;
  hideSecretIntercept?: boolean;
  discreteOnly?: boolean;
}

export function buildPolynomialPlotTraces({
  curve,
  secret,
  shares,
  selectedShareIds,
  alternativeCurves = [],
  hideOriginalCurve = false,
  hideSecretIntercept = false,
  discreteOnly = false,
}: PolynomialPlotTraceOptions): Data[] {
  const traces: Data[] = [];

  // 1. Alternative candidate curves (Muted purple, dashed)
  alternativeCurves.forEach((alt, index) => {
    traces.push({
      type: 'scatter',
      mode: 'lines',
      name:
        index === 0
          ? `Candidate Q(x) (λ=${alt.lambda})`
          : `Candidate Q(x) (λ=${alt.lambda})`,
      x: alt.series.x,
      y: alt.series.y,
      line: {
        color: '#A78BFA',
        width: 1.75,
        dash: 'dash',
      },
      opacity: 0.72,
      hovertemplate: 'x: %{x:.2f}<br>Q(x): %{y:.2f}<extra>Candidate</extra>',
    });

    if (hideSecretIntercept) {
      traces.push({
        type: 'scatter',
        mode: 'markers',
        name: `Possible Secret (${alt.intercept.toFixed(1)})`,
        showlegend: index === 0,
        x: [0],
        y: [alt.intercept],
        marker: {
          color: '#A78BFA',
          size: 9,
          symbol: 'diamond-open',
          line: { width: 2, color: '#A78BFA' },
        },
        hovertemplate: 'Possible S = %{y:.2f}<extra>x = 0</extra>',
      });
    }
  });

  // 2. Primary polynomial curve (Blue)
  if (!hideOriginalCurve && !discreteOnly) {
    traces.push({
      type: 'scatter',
      mode: 'lines',
      name: 'Polynomial P(x)',
      x: curve.x,
      y: curve.y,
      line: {
        color: '#60A5FA',
        width: 2.75,
      },
      hovertemplate: 'x: %{x:.2f}<br>P(x): %{y:.2f}<extra>P(x)</extra>',
    });
  }

  // 3. Unselected shares (Gray open circles)
  const unselected = shares.filter((s) => !selectedShareIds.includes(s.id));
  if (unselected.length > 0) {
    traces.push({
      type: 'scatter',
      mode: 'markers',
      name: 'Unselected Shares',
      x: unselected.map((s) => s.x),
      y: unselected.map((s) => s.y),
      text: unselected.map((s) => s.label),
      marker: {
        color: '#94A3B8',
        size: 10,
        symbol: 'circle-open',
        line: { width: 2, color: '#94A3B8' },
      },
      hovertemplate: '%{text}<br>(%{x}, %{y:.2f})<extra>Unselected</extra>',
    });
  }

  // 4. Selected shares (Green filled circles)
  const selected = shares.filter((s) => selectedShareIds.includes(s.id));
  if (selected.length > 0) {
    traces.push({
      type: 'scatter',
      mode: 'text+markers',
      name: 'Selected Shares',
      x: selected.map((s) => s.x),
      y: selected.map((s) => s.y),
      text: selected.map((s) => `#${s.id}`),
      textposition: 'top center',
      textfont: { size: 10, color: '#34D399' },
      marker: {
        color: '#34D399',
        size: 11,
        symbol: 'circle',
        line: { width: 1.5, color: '#064E3B' },
      },
      hovertemplate: 'Share #%{text}<br>(%{x}, %{y:.2f})<extra>Selected</extra>',
    });
  }

  // 5. Synthetic secret intercept (Amber diamond at x = 0)
  if (!hideSecretIntercept) {
    traces.push({
      type: 'scatter',
      mode: 'text+markers',
      name: 'Secret Intercept (0, S)',
      x: [0],
      y: [secret],
      text: [`S=${Number(secret.toFixed(2))}`],
      textposition: 'middle left',
      textfont: { size: 11, color: '#FBBF24' },
      marker: {
        color: '#FBBF24',
        size: 13,
        symbol: 'diamond',
        line: { width: 1.5, color: '#78350F' },
      },
      hovertemplate: 'Synthetic Secret S = %{y:.2f}<extra>x = 0</extra>',
    });
  }

  return traces;
}
