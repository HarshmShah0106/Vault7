import { cn } from '@/utils/cn';

interface FormulaContainerProps {
  label: string;
  formula: string;
  caption?: string;
  className?: string;
}

export function FormulaContainer({
  label,
  formula,
  caption,
  className,
}: FormulaContainerProps) {
  return (
    <div
      className={cn(
        'rounded-md border border-border bg-muted/50 p-3.5',
        className,
      )}
    >
      <div className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="overflow-x-auto font-mono text-sm font-medium text-foreground">
        {formula}
      </div>
      {caption && (
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{caption}</p>
      )}
    </div>
  );
}
