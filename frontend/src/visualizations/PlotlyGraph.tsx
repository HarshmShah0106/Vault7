import { useEffect, useRef, useState } from 'react';
import type { Config, Data, Layout } from 'plotly.js';
import { Download, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/hooks/useTheme';
import { getPlotlyLayoutTheme } from '@/visualizations/plotlyTheme';

interface PlotlyGraphProps {
  data: Data[];
  layout?: Partial<Layout>;
  height?: number;
  exportFilename?: string;
  onReset?: () => void;
  ariaLabel?: string;
}

type PlotlyModule = typeof import('plotly.js-dist-min');

export function PlotlyGraph({
  data,
  layout,
  height = 440,
  exportFilename = 'vault7-plot',
  onReset,
  ariaLabel = 'Interactive mathematical graph',
}: PlotlyGraphProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const plotlyRef = useRef<PlotlyModule | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    let cancelled = false;
    const el = containerRef.current;
    if (!el) return;

    async function renderPlot() {
      try {
        if (!plotlyRef.current) {
          const mod = await import('plotly.js-dist-min');
          plotlyRef.current = mod;
        }
        if (cancelled || !el) return;

        const Plotly = plotlyRef.current;
        const themeLayout = getPlotlyLayoutTheme(resolvedTheme);

        const mergedLayout: Partial<Layout> = {
          ...themeLayout,
          ...layout,
          height,
          autosize: true,
          xaxis: {
            ...themeLayout.xaxis,
            ...layout?.xaxis,
          },
          yaxis: {
            ...themeLayout.yaxis,
            ...layout?.yaxis,
          },
          legend: {
            orientation: 'h',
            yanchor: 'bottom',
            y: 1.02,
            xanchor: 'left',
            x: 0,
            font: { size: 11 },
            bgcolor: 'rgba(0,0,0,0)',
            ...layout?.legend,
          },
        };

        const config: Partial<Config> = {
          responsive: true,
          displaylogo: false,
          displayModeBar: false,
          scrollZoom: true,
        };

        await Plotly.react(el, data, mergedLayout, config);
        if (!cancelled) {
          setLoading(false);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load graph');
          setLoading(false);
        }
      }
    }

    void renderPlot();

    return () => {
      cancelled = true;
    };
  }, [data, layout, height, resolvedTheme]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      if (plotlyRef.current && el) {
        plotlyRef.current.Plots.resize(el);
      }
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (plotlyRef.current && el) {
        plotlyRef.current.purge(el);
      }
    };
  }, []);

  const handleExport = async () => {
    if (!plotlyRef.current || !containerRef.current) return;
    await plotlyRef.current.downloadImage(containerRef.current, {
      format: 'png',
      width: 1200,
      height: 750,
      filename: exportFilename,
    });
  };

  const handleResetView = async () => {
    if (onReset) {
      onReset();
      return;
    }
    if (!plotlyRef.current || !containerRef.current) return;
    await plotlyRef.current.relayout(containerRef.current, {
      'xaxis.autorange': true,
      'yaxis.autorange': true,
    });
  };

  return (
    <div className="relative w-full" aria-label={ariaLabel}>
      <div className="mb-2 flex items-center justify-end gap-1.5">
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => void handleResetView()}
          title="Reset graph view"
          className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset View
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => void handleExport()}
          title="Export graph as PNG"
          className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
        >
          <Download className="h-3.5 w-3.5" />
          Export PNG
        </Button>
      </div>

      {loading && (
        <div
          style={{ height }}
          className="flex items-center justify-center rounded-xl border border-border/40 bg-muted/20 text-xs text-muted-foreground"
        >
          Loading interactive visualization...
        </div>
      )}

      {error && (
        <div
          style={{ height }}
          className="flex items-center justify-center rounded-xl border border-destructive/40 bg-destructive/10 text-xs text-destructive"
        >
          {error}
        </div>
      )}

      <div
        ref={containerRef}
        className={loading || error ? 'hidden' : 'w-full'}
        style={{ minHeight: height }}
      />
    </div>
  );
}
