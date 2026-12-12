import type { ReactNode } from 'react';
import { BookOpen, Cpu } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useExplanationMode } from '@/hooks/useExplanationMode';

interface ConceptCardProps {
  title: string;
  beginnerSummary: string;
  technicalSummary: string;
  analogy?: string;
  badge?: string;
  children?: ReactNode;
}

export function ConceptCard({
  title,
  beginnerSummary,
  technicalSummary,
  analogy,
  badge,
  children,
}: ConceptCardProps) {
  const { mode } = useExplanationMode();

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            {mode === 'beginner' ? (
              <BookOpen className="h-4 w-4 shrink-0 text-primary" />
            ) : (
              <Cpu className="h-4 w-4 shrink-0 text-primary" />
            )}
            <CardTitle>{title}</CardTitle>
          </div>
          {badge && <Badge variant="outline">{badge}</Badge>}
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
        <p className="text-foreground/90">
          {mode === 'beginner' ? beginnerSummary : technicalSummary}
        </p>
        {mode === 'beginner' && analogy && (
          <div className="rounded-md border border-border bg-muted/40 px-3 py-2 text-xs">
            <span className="font-semibold text-foreground">Analogy: </span>
            {analogy}
          </div>
        )}
        {children}
      </CardContent>
    </Card>
  );
}
