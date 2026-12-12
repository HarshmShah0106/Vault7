import { cn } from '@/utils/cn';

interface ProgressProps {
  value: number;
  max?: number;
  variant?: 'default' | 'success' | 'warning';
  className?: string;
  label?: string;
}

export function Progress({
  value,
  max = 100,
  variant = 'default',
  className,
  label,
}: ProgressProps) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const barColor =
    variant === 'success'
      ? 'bg-success'
      : variant === 'warning'
        ? 'bg-warning'
        : 'bg-primary';

  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={label ?? 'Progress'}
      className={cn(
        'h-2.5 w-full overflow-hidden rounded-full bg-muted',
        className,
      )}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-300', barColor)}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
