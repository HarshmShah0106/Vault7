/**
 * Shared Plotly.js theme configuration for Task 2+ mathematical visualizations.
 * Integrates seamlessly with Vault7's glassmorphism surfaces and dark/light tokens.
 */
export function getPlotlyLayoutTheme(resolvedTheme: 'dark' | 'light') {
  const isDark = resolvedTheme === 'dark';

  return {
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: isDark ? 'rgba(15, 23, 42, 0.35)' : 'rgba(241, 245, 249, 0.55)',
    font: {
      family: 'Inter, system-ui, sans-serif',
      color: isDark ? '#E2E8F0' : '#0F172A',
      size: 12,
    },
    xaxis: {
      gridcolor: isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.10)',
      zerolinecolor: isDark ? 'rgba(148, 163, 184, 0.32)' : 'rgba(15, 23, 42, 0.25)',
    },
    yaxis: {
      gridcolor: isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.10)',
      zerolinecolor: isDark ? 'rgba(148, 163, 184, 0.32)' : 'rgba(15, 23, 42, 0.25)',
    },
    colorway: ['#60A5FA', '#34D399', '#FBBF24', '#A78BFA', '#F87171'],
    margin: { l: 48, r: 24, t: 36, b: 44 },
  };
}
