import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/hooks/useTheme';
import { ShamirVisualizerPage } from '@/pages/ShamirVisualizerPage';

// Mock PlotlyGraph so jsdom doesn't need canvas/WebGL
vi.mock('@/visualizations/PlotlyGraph', () => ({
  PlotlyGraph: ({ ariaLabel }: { ariaLabel?: string }) => (
    <div data-testid="mock-plotly-graph">{ariaLabel ?? 'Graph'}</div>
  ),
}));

function renderVisualizer() {
  return render(
    <ThemeProvider>
      <ShamirVisualizerPage />
    </ThemeProvider>,
  );
}

describe('ShamirVisualizerPage', () => {
  it('starts in 4-of-5 locked state and unlocks when 5th share is selected', () => {
    renderVisualizer();

    expect(screen.getByText(/Vault Locked \(Educational Demo\)/i)).toBeInTheDocument();
    expect(screen.getByText('4 / 5 shares')).toBeInTheDocument();
    expect(
      screen.getByText(/Multiple possible curves pass through the available shares/i),
    ).toBeInTheDocument();

    // Click shortcut "Select 5 shares"
    fireEvent.click(screen.getByRole('button', { name: 'Select 5 shares' }));
    expect(screen.getByText(/Vault Unlocked \(Educational Demo\)/i)).toBeInTheDocument();
    expect(screen.getByText('5 / 5 shares')).toBeInTheDocument();
    expect(
      screen.getByText(/Reconstructed synthetic secret: S = 7/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Enough independent shares are now available/i),
    ).toBeInTheDocument();
  });

  it('keeps the original polynomial stable when selecting and deselecting holders', () => {
    renderVisualizer();

    // Unlock with 5 shares -> S = 7
    fireEvent.click(screen.getByRole('button', { name: 'Select 5 shares' }));
    expect(
      screen.getByText(/Reconstructed synthetic secret: S = 7/i),
    ).toBeInTheDocument();

    // Deselect K5 -> locked, then select K6 (a different 5th share!) -> still S = 7
    fireEvent.click(screen.getByRole('button', { name: /K5/i }));
    expect(screen.getByText(/Vault Locked/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /K6/i }));
    expect(screen.getByText(/Vault Unlocked/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Reconstructed synthetic secret: S = 7/i),
    ).toBeInTheDocument();
  });

  it('adapts shortcut buttons dynamically when k changes', () => {
    renderVisualizer();
    const kInput = screen.getByLabelText('k:');
    fireEvent.change(kInput, { target: { value: '3' } });

    expect(screen.getByRole('button', { name: 'Select 2 shares' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Select 3 shares' })).toBeInTheDocument();
  });
});
