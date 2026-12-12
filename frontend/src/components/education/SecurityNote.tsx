import type { ReactNode } from 'react';
import { AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import { cn } from '@/utils/cn';

interface SecurityNoteProps {
  title: string;
  children: ReactNode;
  tone?: 'info' | 'warning' | 'critical';
  className?: string;
}

export function SecurityNote({
  title,
  children,
  tone = 'info',
  className,
}: SecurityNoteProps) {
  const styles =
    tone === 'warning'
      ? 'border-warning/40 bg-warning/10 text-foreground'
      : tone === 'critical'
        ? 'border-destructive/40 bg-destructive/10 text-foreground'
        : 'border-primary/30 bg-primary/5 text-foreground';

  const Icon =
    tone === 'warning'
      ? AlertTriangle
      : tone === 'critical'
        ? ShieldAlert
        : Info;

  const iconColor =
    tone === 'warning'
      ? 'text-warning'
      : tone === 'critical'
        ? 'text-destructive'
        : 'text-primary';

  return (
    <div className={cn('rounded-md border px-4 py-3 text-sm', styles, className)}>
      <div className="flex items-start gap-2.5">
        <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', iconColor)} />
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wide">{title}</div>
          <div className="text-xs leading-relaxed text-muted-foreground">{children}</div>
        </div>
      </div>
    </div>
  );
}
