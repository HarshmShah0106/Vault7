import { BookOpen, Cpu } from 'lucide-react';
import { useExplanationMode } from '@/hooks/useExplanationMode';

export function ModeToggle() {
  const { mode, setMode } = useExplanationMode();

  return (
    <div
      className="inline-flex items-center rounded-md border border-border bg-muted/60 p-0.5"
      role="group"
      aria-label="Explanation mode"
    >
      <button
        type="button"
        onClick={() => setMode('beginner')}
        aria-pressed={mode === 'beginner'}
        className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
          mode === 'beginner'
            ? 'bg-card text-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <BookOpen className="h-3.5 w-3.5" />
        <span>Beginner</span>
      </button>
      <button
        type="button"
        onClick={() => setMode('technical')}
        aria-pressed={mode === 'technical'}
        className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
          mode === 'technical'
            ? 'bg-card text-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <Cpu className="h-3.5 w-3.5" />
        <span>Technical</span>
      </button>
    </div>
  );
}
