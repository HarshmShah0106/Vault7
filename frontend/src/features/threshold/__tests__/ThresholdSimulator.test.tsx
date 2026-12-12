import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ExplanationModeProvider } from '@/hooks/useExplanationMode';
import { ThresholdSimulatorPanel } from '@/features/threshold/ThresholdSimulatorPanel';

function renderSimulator(k = 5, n = 7) {
  return render(
    <ExplanationModeProvider>
      <ThresholdSimulatorPanel vaultName="Test Demo Vault" k={k} n={n} />
    </ExplanationModeProvider>,
  );
}

describe('ThresholdSimulatorPanel', () => {
  it('starts locked with 3 of 5 shares and unlocks when k shares are selected', () => {
    renderSimulator(5, 7);

    expect(screen.getByText('LOCKED')).toBeInTheDocument();
    expect(screen.getByText('3 / 5')).toBeInTheDocument();

    // Select Holder #4 and Holder #5
    fireEvent.click(screen.getByRole('button', { name: /Holder #4/i }));
    expect(screen.getByText('4 / 5')).toBeInTheDocument();
    expect(screen.getByText('LOCKED')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Holder #5/i }));
    expect(screen.getByText('5 / 5')).toBeInTheDocument();
    expect(screen.getByText('UNLOCKED (SIMULATED)')).toBeInTheDocument();
  });

  it('resets back to locked state when Reset is clicked', () => {
    renderSimulator(5, 7);
    fireEvent.click(screen.getByRole('button', { name: /Select 5 Shares/i }));
    expect(screen.getByText('UNLOCKED (SIMULATED)')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reset/i }));
    expect(screen.getByText('LOCKED')).toBeInTheDocument();
    expect(screen.getByText('0 / 5')).toBeInTheDocument();
  });

  it('paginates holder cards when n exceeds page size', () => {
    renderSimulator(10, 45);
    expect(screen.getByText(/Showing holders 1–20 of 45/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Next/i }));
    expect(screen.getByText(/Showing holders 21–40 of 45/i)).toBeInTheDocument();
  });
});
