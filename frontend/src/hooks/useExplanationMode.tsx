import { createContext, useContext, useState, type ReactNode } from 'react';
import type { ExplanationMode } from '@/types/threshold';

interface ExplanationModeContextValue {
  mode: ExplanationMode;
  setMode: (mode: ExplanationMode) => void;
  toggleMode: () => void;
}

const ExplanationModeContext = createContext<ExplanationModeContextValue | undefined>(
  undefined,
);

export function ExplanationModeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ExplanationMode>('beginner');

  const toggleMode = () =>
    setMode((prev) => (prev === 'beginner' ? 'technical' : 'beginner'));

  return (
    <ExplanationModeContext.Provider value={{ mode, setMode, toggleMode }}>
      {children}
    </ExplanationModeContext.Provider>
  );
}

export function useExplanationMode(): ExplanationModeContextValue {
  const context = useContext(ExplanationModeContext);
  if (!context) {
    throw new Error('useExplanationMode must be used within an ExplanationModeProvider');
  }
  return context;
}
