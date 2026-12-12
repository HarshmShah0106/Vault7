import { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { useExplanationMode } from '@/hooks/useExplanationMode';

export interface WalkthroughStep {
  id: string;
  title: string;
  beginnerText: string;
  technicalText: string;
  keyTakeaway: string;
}

interface StepWalkthroughProps {
  title: string;
  steps: WalkthroughStep[];
}

export function StepWalkthrough({ title, steps }: StepWalkthroughProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const { mode } = useExplanationMode();
  const current = steps[activeIndex];

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>{title}</CardTitle>
          <span className="font-mono text-xs text-muted-foreground">
            Step {activeIndex + 1} of {steps.length}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={title}>
          {steps.map((step, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={step.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIndex(index)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-primary bg-primary/15 text-primary'
                    : 'border-border bg-muted/40 text-muted-foreground hover:text-foreground'
                }`}
              >
                {index + 1}. {step.title}
              </button>
            );
          })}
        </div>

        <div className="rounded-md border border-border bg-muted/30 p-4 space-y-3">
          <h4 className="text-sm font-semibold text-foreground">
            {activeIndex + 1}. {current.title}
          </h4>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {mode === 'beginner' ? current.beginnerText : current.technicalText}
          </p>
          <div className="flex items-start gap-2 rounded-md border border-success/30 bg-success/10 px-3 py-2 text-xs text-foreground">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
            <span>
              <strong className="font-semibold">Key takeaway: </strong>
              {current.keyTakeaway}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
            disabled={activeIndex === 0}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setActiveIndex((prev) => Math.min(steps.length - 1, prev + 1))
            }
            disabled={activeIndex === steps.length - 1}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
