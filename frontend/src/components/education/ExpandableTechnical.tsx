import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronRight, Code2 } from 'lucide-react';

interface ExpandableTechnicalProps {
  title?: string;
  children: ReactNode;
  defaultOpen?: boolean;
}

export function ExpandableTechnical({
  title = 'Technical Explanation',
  children,
  defaultOpen = false,
}: ExpandableTechnicalProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-md border border-border bg-muted/30">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-medium text-foreground hover:bg-muted/60"
      >
        <span className="flex items-center gap-2">
          <Code2 className="h-3.5 w-3.5 text-primary" />
          {title}
        </span>
        {open ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </button>
      {open && (
        <div className="border-t border-border px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
          {children}
        </div>
      )}
    </div>
  );
}
