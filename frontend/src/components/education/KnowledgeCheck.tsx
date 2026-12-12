import { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { useExplanationMode } from '@/hooks/useExplanationMode';
import type { KnowledgeCheckQuestion } from '@/math/knowledgeChecks';

interface KnowledgeCheckProps {
  questions: KnowledgeCheckQuestion[];
}

export function KnowledgeCheck({ questions }: KnowledgeCheckProps) {
  const { mode } = useExplanationMode();
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const current = questions[index];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === current.correctIndex;

  const handleSelectQuestion = (nextIdx: number) => {
    setIndex(nextIdx);
    setSelectedOption(null);
  };

  return (
    <GlassSurface variant="clear" className="p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-primary" />
          <h3 className="text-base font-semibold text-foreground">
            Optional Knowledge Check
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          {questions.map((q, qIdx) => (
            <button
              key={q.id}
              type="button"
              onClick={() => handleSelectQuestion(qIdx)}
              aria-label={`Question ${qIdx + 1}`}
              className={`h-7 w-7 rounded-lg font-mono text-xs transition-colors ${
                qIdx === index
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted/50 text-muted-foreground hover:text-foreground'
              }`}
            >
              {qIdx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-sm font-medium text-foreground">{current.question}</p>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {current.options.map((option, optIdx) => {
            const chosen = selectedOption === optIdx;
            const correct = optIdx === current.correctIndex;

            let style =
              'border-border/60 bg-background/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground';
            if (isAnswered) {
              if (correct) {
                style = 'border-success/60 bg-success/15 text-foreground';
              } else if (chosen) {
                style = 'border-destructive/60 bg-destructive/15 text-foreground';
              }
            }

            return (
              <button
                key={option}
                type="button"
                onClick={() => setSelectedOption(optIdx)}
                className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-xs transition-colors ${style}`}
              >
                <span>{option}</span>
                {isAnswered && correct && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                )}
                {isAnswered && chosen && !correct && (
                  <XCircle className="h-4 w-4 shrink-0 text-destructive" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div
            role="status"
            className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${
              isCorrect
                ? 'border-success/40 bg-success/10 text-foreground'
                : 'border-warning/40 bg-warning/10 text-foreground'
            }`}
          >
            <div className="mb-1 font-semibold">
              {isCorrect ? 'Correct' : 'Not quite — try reviewing this concept'}
            </div>
            <p className="text-muted-foreground">
              {mode === 'beginner'
                ? current.beginnerExplanation
                : current.technicalExplanation}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setSelectedOption(null)}
            disabled={!isAnswered}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Retry
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              handleSelectQuestion((index + 1) % questions.length)
            }
          >
            Next Question
          </Button>
        </div>
      </div>
    </GlassSurface>
  );
}
